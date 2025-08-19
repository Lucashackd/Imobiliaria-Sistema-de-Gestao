import type { ReactNode } from "react";
import { ClienteProvider } from "./cliente-context";
import { UserManagementProvider } from "./user-management-context";
import { useAuth } from "./auth-context";

interface IAuthenticatedProvidersProps {
  children: ReactNode;
}

/**
 * Providers que só devem ser carregados após a autenticação ser confirmada
 */
export const AuthenticatedProviders = ({ children }: IAuthenticatedProvidersProps) => {
  const { isAuthenticated, isLoading } = useAuth();

  // Se ainda está carregando a autenticação, não carregar os providers dependentes
  if (isLoading) {
    return <>{children}</>;
  }

  // Se não está autenticado, não carregar os providers que dependem de auth
  if (!isAuthenticated) {
    return <>{children}</>;
  }

  // Usuário autenticado - carregar todos os providers dependentes
  return (
    <ClienteProvider>
      <UserManagementProvider>
        {children}
      </UserManagementProvider>
    </ClienteProvider>
  );
};
