/* eslint-disable react-refresh/only-export-components */
import type { Cliente } from "@/types/cliente";
import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { clienteService } from "@/services";
import { useAsyncState } from "@/hooks/useAsyncState";
import { useAuth } from "@/contexts/auth-context";

interface ClienteContextType {
  clientes: Cliente[];
  loading: boolean;
  error: string | null;
  initialized: boolean;
  adicionarCliente: (
    cliente: Omit<Cliente, "id" | "createdAt" | "updatedAt">
  ) => Promise<Cliente | null>;
  editarCliente: (
    id: string,
    cliente: Partial<Omit<Cliente, "id" | "createdAt">>
  ) => Promise<boolean>;
  editarClienteComprovantes: (
    id: string,
    comprovantes: Record<string, string>
  ) => Promise<boolean>;
  excluirCliente: (id: string) => Promise<boolean>;
  buscarClientePorNome: (nome: string) => Cliente | undefined;
  refreshClientes: () => Promise<void>;
}

const ClienteContext = createContext<ClienteContextType | undefined>(undefined);

export function ClienteProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const {
    data: clientes,
    loading,
    error,
    execute,
    setData,
    setLoading,
    setError,
  } = useAsyncState<Cliente[]>({ initialLoading: true });

  const [hasInitialized, setHasInitialized] = useState(false);

  const loadClientes = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const result = await clienteService.getAllClientes();
      setData(result);

      setHasInitialized(true);
    } catch (error) {
      console.error("Erro ao carregar clientes:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Erro desconhecido";
      setError(errorMessage);
      setHasInitialized(true); // Mesmo com erro, marcamos como inicializado
    } finally {
      setLoading(false);
    }
  }, [setData, setLoading, setError]);

  // Carregar clientes ao montar o componente, mas apenas se estiver autenticado
  useEffect(() => {
    // Aguardar que a autenticação termine de carregar
    if (authLoading) {
      return; // Ainda carregando autenticação, não fazer nada
    }

    // Se já inicializou, não tentar novamente
    if (hasInitialized) {
      return;
    }

    // Se autenticado, carregar clientes
    if (isAuthenticated) {
      loadClientes();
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
    loadClientes,
    setError,
    setLoading,
  ]);

  const adicionarCliente = async (
    clienteData: Omit<Cliente, "id" | "createdAt" | "updatedAt">
  ): Promise<Cliente | null> => {
    try {
      setLoading(true);
      setError(null);

      const result = await clienteService.addCliente(clienteData);
      if (result) {
        await loadClientes(); // Recarregar lista após adicionar
      }
      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      setError(errorMessage);
      console.error('Erro ao adicionar cliente:', error);
      // Propagar o erro para que apareça na tela
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const editarCliente = async (
    id: string,
    clienteData: Partial<Omit<Cliente, "id" | "createdAt">>
  ): Promise<boolean> => {
    const result = await execute(() =>
      clienteService.updateCliente(id, clienteData)
    );
    if (result !== null) {
      await loadClientes(); // Recarregar lista após atualizar
      return true;
    }
    return false;
  };

  const editarClienteComprovantes = async (
    id: string,
    comprovantes: Record<string, string>
  ): Promise<boolean> => {
    const result = await execute(() =>
      clienteService.updateClienteComprovantes(id, comprovantes)
    );
    if (result !== null) {
      await loadClientes(); // Recarregar lista após atualizar
      return true;
    }
    return false;
  };

  const excluirCliente = async (id: string): Promise<boolean> => {
    const result = await execute(() => clienteService.deleteCliente(id));
    if (result !== null) {
      await loadClientes(); // Recarregar lista após deletar
      return true;
    }
    return false;
  };

  const buscarClientePorNome = (nome: string): Cliente | undefined => {
    return clientes?.find((cliente) => cliente.nome === nome);
  };

  const refreshClientes = async (): Promise<void> => {
    if (isAuthenticated) {
      setHasInitialized(false); // Reset para permitir novo carregamento
      await loadClientes();
    } else {
      setError("Usuário não autenticado");
    }
  };

  const value = {
    clientes: clientes || [],
    loading,
    error,
    initialized: hasInitialized,
    adicionarCliente,
    editarCliente,
    editarClienteComprovantes,
    excluirCliente,
    buscarClientePorNome,
    refreshClientes,
  };

  return (
    <ClienteContext.Provider value={value}>{children}</ClienteContext.Provider>
  );
}

export function useClientes() {
  const context = useContext(ClienteContext);
  if (context === undefined) {
    throw new Error("useClientes deve ser usado dentro de ClienteProvider");
  }
  return context;
}
