import { useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import { ChangePasswordForm } from "./change-password-form";

interface FirstLoginCheckProps {
  children: React.ReactNode;
}

export function FirstLoginCheck({ children }: FirstLoginCheckProps) {
  const { user, refreshUser } = useAuth();
  const [showChangePassword, setShowChangePassword] = useState(false);

  // Verificar se é primeiro login quando o usuário está carregado
  const isFirstLogin = user?.isFirstLogin === true;

  const handlePasswordChanged = async () => {
    // Atualizar dados do usuário após mudança de senha
    await refreshUser();
    setShowChangePassword(false);
  };

  // Se é primeiro login, mostrar formulário de alteração de senha
  if (isFirstLogin || showChangePassword) {
    return <ChangePasswordForm onPasswordChanged={handlePasswordChanged} />;
  }

  // Caso contrário, mostrar o conteúdo normal
  return <>{children}</>;
}
