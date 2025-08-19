import type { ReactNode } from "react";
import { AuthProvider } from "./auth-context";
import { AlertProvider } from "./alert-context";
import { FormCadastroProvider } from "./form-cadastro-context";
import { AuthenticatedProviders } from "./authenticated-providers";

interface IAppProvidersProps {
  children: ReactNode;
}

export const AppProviders = ({ children }: IAppProvidersProps) => {
  return (
    <AuthProvider>
      <AlertProvider>
        <AuthenticatedProviders>
          <FormCadastroProvider>
            {children}
          </FormCadastroProvider>
        </AuthenticatedProviders>
      </AlertProvider>
    </AuthProvider>
  );
};
