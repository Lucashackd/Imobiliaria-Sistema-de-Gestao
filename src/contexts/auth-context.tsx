/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import type { User } from "@/types/auth";
import { authService } from "@/services";
import { userService } from "@/services";

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  clearError: () => void;
  refreshUser: () => Promise<void>;
  sendPasswordResetEmail: (
    email: string
  ) => Promise<{ success: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Observer para mudanças no estado de autenticação do Firebase
  useEffect(() => {
    const unsubscribe = authService.onAuthStateChanged((user) => {
      setUser(user);
      setIsLoading(false);
    });

    return unsubscribe; // Cleanup
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await authService.login(email, password);

      if (result.success && result.user) {
        setUser(result.user);
        return true;
      } else {
        setError(result.error || "Erro desconhecido no login");
        return false;
      }
    } catch (error) {
      console.error("Erro inesperado no login:", error);
      setError("Erro inesperado. Tente novamente.");
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    setIsLoading(true);
    setError(null);

    try {
      await authService.logout();
      setUser(null);
    } catch (error) {
      console.error("Erro no logout:", error);
      setError("Erro ao fazer logout");
      // Mesmo com erro, limpar o estado local
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const clearError = () => {
    setError(null);
  };

  const refreshUser = async (): Promise<void> => {
    try {
      const currentFirebaseUser = authService.getCurrentFirebaseUser();
      if (currentFirebaseUser) {
        // Buscar dados atualizados do Firestore
        const updatedUser = await userService.getUserById(
          currentFirebaseUser.uid
        );
        setUser(updatedUser);
      }
    } catch (error) {
      console.error("Erro ao atualizar dados do usuário:", error);
    }
  };

  const sendPasswordResetEmail = async (
    email: string
  ): Promise<{ success: boolean; error?: string }> => {
    return await authService.sendPasswordResetEmail(email);
  };

  const value = {
    user,
    isAuthenticated: !!user,
    isLoading,
    error,
    login,
    logout,
    clearError,
    refreshUser,
    sendPasswordResetEmail,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth deve ser usado dentro de AuthProvider");
  }
  return context;
}
