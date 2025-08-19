/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { User } from "@/types/auth";
import { userService } from "@/services";
import { authService } from "@/services/firebase-auth";
import { useAsyncState } from "@/hooks/useAsyncState";
import { signOut } from "firebase/auth";
import { auth } from "@/firebase";
import { useAuth } from "@/contexts/auth-context";

interface UserManagementContextType {
  users: User[];
  loading: boolean;
  error: string | null;
  initialized: boolean;
  addUser: (
    user: Omit<User, "id" | "createdAt" | "updatedAt"> & { senha: string }
  ) => Promise<User | null>;
  updateUser: (
    id: string,
    user: Partial<Omit<User, "id" | "createdAt">>
  ) => Promise<boolean>;
  disableUser: (id: string) => Promise<boolean>;
  activateUser: (id: string) => Promise<boolean>;
  getUserById: (id: string) => User | undefined;
  refreshUsers: () => Promise<void>;
}

const UserManagementContext = createContext<
  UserManagementContextType | undefined
>(undefined);

export function UserManagementProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const {
    data: users,
    loading,
    error,
    execute,
    setData,
    setLoading,
    setError,
  } = useAsyncState<User[]>({ initialLoading: true });

  const [hasInitialized, setHasInitialized] = useState(false);

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const result = await userService.getAllUsers();
      setData(result);

      setHasInitialized(true);
    } catch (error) {
      console.error("Erro ao carregar usuários:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Erro desconhecido";
      setError(errorMessage);
      setHasInitialized(true); // Mesmo com erro, marcamos como inicializado
    } finally {
      setLoading(false);
    }
  }, [setData, setLoading, setError]);

  // Carregar usuários ao montar o componente, mas apenas se estiver autenticado
  useEffect(() => {
    // Aguardar que a autenticação termine de carregar
    if (authLoading) {
      return; // Ainda carregando autenticação, não fazer nada
    }

    // Se já inicializou, não tentar novamente
    if (hasInitialized) {
      return;
    }

    // Se autenticado, carregar usuários
    if (isAuthenticated) {
      loadUsers();
    } else {
      // Não autenticado, marcar como inicializado com erro
      setError("Usuário não autenticado");
      setHasInitialized(true);
      setLoading(false);
    }
  }, [
    authLoading,
    isAuthenticated,
    hasInitialized,
    loadUsers,
    setError,
    setLoading,
  ]);

  const addUser = async (
    userData: Omit<User, "id" | "createdAt" | "updatedAt"> & { senha: string }
  ): Promise<User | null> => {
    try {
      // 1. Criar usuário no Firebase Authentication
      const authResult = await authService.createUserInAuth(
        userData.email,
        userData.senha
      );

      if (!authResult.success) {
        throw new Error(
          authResult.error || "Erro ao criar usuário no Firebase Auth"
        );
      }

      // 2. Criar usuário no Firestore usando o UID do Firebase Auth
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { senha: _, ...userDataWithoutPassword } = userData;
      const userWithFirstLogin = {
        ...userDataWithoutPassword,
        isFirstLogin: true, // Marcar como primeiro login
      };

      const result = await execute(() =>
        userService.addUserWithCustomId(authResult.uid!, userWithFirstLogin)
      );

      if (result) {
        await signOut(auth);
      }
      return result;
    } catch (error) {
      console.error("Erro ao criar usuário:", error);
      throw error;
    }
  };

  const updateUser = async (
    id: string,
    userData: Partial<Omit<User, "id" | "createdAt">>
  ): Promise<boolean> => {
    try {
      const user = await execute(() => userService.getUserById(id));
      if (user?.email !== userData.email) {
        // Se certifica que todos os campos necessários estão presentes e não são undefined
        if (!userData.email || !userData.nome || !userData.role) {
          throw new Error("Dados obrigatórios ausentes para adicionar usuário");
        }

        // Cria usuário no Auth
        const authResult = await authService.createUserInAuth(
          userData.email,
          "123456"
        );

        if (authResult.success && authResult.uid) {
          // Cria usuário no Firestore com o mesmo UID do Auth
          const newUser = {
            email: userData.email,
            nome: userData.nome,
            role: userData.role,
            status: true,
            isFirstLogin: true,
          };
          const addResult = await execute(() =>
            userService.addUserWithCustomId(authResult.uid!, newUser)
          );

          if (addResult !== null) {
            const deleteOld = await execute(() => userService.deleteUser(id));

            if (deleteOld) {
              await loadUsers(); // Recarregar lista após adicionar
              return true;
            }
            console.error("Erro ao deletar usuário antigo");
            return false;
          }
          console.error("Erro ao adicionar usuário no Firestore");
          return false;
        }

        console.error("Erro ao criar usuário no Firebase Auth ou Firestore");
        return false;
      }

      const result = await execute(() => userService.updateUser(id, userData));
      if (result !== null) {
        await loadUsers(); // Recarregar lista após atualizar
        return true;
      }

      return false;
    } catch (error) {
      console.error("Erro ao atualizar usuário:", error);
      return false;
    }
  };

  const disableUser = async (id: string): Promise<boolean> => {
    try {
      const result = await execute(() => userService.disableUser(id));
      if (result !== null) {
        await loadUsers(); // Recarregar lista após deletar
        return true;
      }
      return false;
    } catch (error) {
      console.error("Erro ao deletar usuário:", error);
      return false;
    }
  };

  const activateUser = async (id: string): Promise<boolean> => {
    try {
      const user = getUserById(id);
      if (!user) {
        throw new Error("Usuário não encontrado");
      }

      const updatedUser = { ...user, status: true };
      const result = await updateUser(id, updatedUser);
      return result;
    } catch (error) {
      console.error("Erro ao ativar usuário:", error);
      return false;
    }
  };

  const getUserById = (id: string): User | undefined => {
    return users?.find((user) => user.id === id);
  };

  const refreshUsers = async (): Promise<void> => {
    if (isAuthenticated) {
      setHasInitialized(false); // Reset para permitir novo carregamento
      await loadUsers();
    } else {
      setError("Usuário não autenticado");
    }
  };

  const value = {
    users: users || [],
    loading,
    error,
    initialized: hasInitialized,
    addUser,
    updateUser,
    disableUser,
    activateUser,
    getUserById,
    refreshUsers,
  };

  return (
    <UserManagementContext.Provider value={value}>
      {children}
    </UserManagementContext.Provider>
  );
}

export function useUserManagement() {
  const context = useContext(UserManagementContext);
  if (context === undefined) {
    throw new Error(
      "useUserManagement deve ser usado dentro de UserManagementProvider"
    );
  }
  return context;
}
