import { useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TabsContent } from "@/components/ui/tabs";
import { Alert } from "@/components/ui/alert";
import { ScrollToTopButton } from "@/components/ui/scroll-to-top-button";
import { Shield, User as UserIcon, UserPlus } from "lucide-react";
import { useUserManagement } from "@/contexts/user-management-context";
import { UserManagement } from "@/components/Contents/user-management";
import type { User } from "@/types/auth";

function AdminTabContent() {
  const { disableUser, activateUser } = useUserManagement();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [alert, setAlert] = useState<{
    type: "success" | "error";
    message: string;
    isVisible: boolean;
  }>({
    type: "success",
    message: "",
    isVisible: false,
  });

  const showAlert = (type: "success" | "error", message: string) => {
    setAlert({ type, message, isVisible: true });
  };

  const hideAlert = () => {
    setAlert((prev) => ({ ...prev, isVisible: false }));
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingUser(null);
  };

  const handleDelete = async (userId: string) => {
    try {
      const success = await disableUser(userId);
      if (success) {
        showAlert("success", "Usuário desativado com sucesso!");
      } else {
        showAlert("error", "Erro ao desativar usuário. Tente novamente.");
      }
    } catch (error) {
      console.error("Erro ao desativar usuário:", error);
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Erro inesperado ao desativar usuário.";
      showAlert("error", errorMessage);
    }
  };

  const handleActivate = async (userId: string) => {
    try {
      const success = await activateUser(userId);
      if (success) {
        showAlert("success", "Usuário ativado com sucesso!");
      } else {
        showAlert("error", "Erro ao ativar usuário. Tente novamente.");
      }
    } catch (error) {
      console.error("Erro ao ativar usuário:", error);
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Erro inesperado ao ativar usuário.";
      showAlert("error", errorMessage);
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(new Date(date));
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case "administrador":
        return "bg-red-100 text-red-800";
      case "gerente":
        return "bg-amber-100 text-amber-800";
      case "financeiro":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "administrador":
        return <Shield className="h-4 w-4" />;
      case "gerente":
        return <UserIcon className="h-4 w-4" />;
      case "financeiro":
        return <UserIcon className="h-4 w-4" />;
      default:
        return <UserIcon className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Painel Administrativo</CardTitle>
          <CardDescription>
            Gerencie os usuários e suas permissões de sistema.
          </CardDescription>
          <CardAction>
            <Button
              size={"icon"}
              onClick={() => setIsFormOpen(true)}
              className="sm:w-auto sm:px-3"
            >
              <UserPlus className="h-4 w-4" />
              <span className="hidden sm:block">Adicionar Usuário</span>
            </Button>
          </CardAction>
        </CardHeader>

        <CardContent className="space-y-4">
          <UserManagement
            isFormOpen={isFormOpen}
            editingUser={editingUser}
            handleEdit={handleEdit}
            handleCloseForm={handleCloseForm}
            handleDelete={handleDelete}
            handleActivate={handleActivate}
            formatDate={formatDate}
            getRoleColor={getRoleColor}
            getRoleIcon={getRoleIcon}
            showAlert={showAlert}
          />
        </CardContent>
      </Card>

      {/* Alert */}
      <Alert
        type={alert.type}
        message={alert.message}
        isVisible={alert.isVisible}
        onClose={hideAlert}
      />

      {/* Botão voltar ao topo */}
      <ScrollToTopButton />
    </div>
  );
}

export function AdminTab() {
  const { user } = useAuth();

  // Se não há usuário carregado ainda, não renderizar nada
  if (!user) {
    return null;
  }

  if (user.role !== "administrador") {
    return null;
  }

  return (
    <TabsContent value="admin">
      <AdminTabContent />
    </TabsContent>
  );
}
