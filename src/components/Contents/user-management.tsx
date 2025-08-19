import { useUserManagement } from "@/contexts/user-management-context";
import { useAuth } from "@/contexts/auth-context";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Edit,
  Users,
  Mail,
  Calendar,
  Shield,
  User as UserIcon,
  UserSearch,
  Power,
  PowerOff,
} from "lucide-react";
import { UserForm } from "@/components/Forms/user-form";
import type { User } from "@/types/auth";
import { useMemo, useState, type ReactElement } from "react";
import { Input } from "../ui/input";

interface UserManagementProps {
  isFormOpen: boolean;
  editingUser: User | null;
  handleEdit: (user: User) => void;
  handleCloseForm: () => void;
  handleDelete: (userId: string) => void;
  handleActivate: (userId: string) => void;
  formatDate: (date: Date) => string;
  getRoleColor: (role: string) => string;
  getRoleIcon: (role: string) => ReactElement;
  showAlert?: (type: "success" | "error", message: string) => void;
}

export function UserManagement({
  isFormOpen,
  editingUser,
  handleEdit,
  handleCloseForm,
  handleDelete,
  handleActivate,
  formatDate,
  getRoleColor,
  getRoleIcon,
  showAlert,
}: UserManagementProps) {
  const { users, initialized, error, refreshUsers } = useUserManagement();
  const { user: currentUser } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");

  // Filtrar usuarios baseado no termo de pesquisa
  const filteredUsers = useMemo(() => {
    if (!searchTerm.trim()) {
      return users;
    }

    const searchLower = searchTerm.toLowerCase();
    return users.filter((usuario) => {
      const emailMatch = usuario.email.toLowerCase().includes(searchLower);
      const nomeMatch = usuario.nome.includes(searchTerm);
      const roleMatch = usuario.role.toLowerCase().includes(searchLower);

      return emailMatch || nomeMatch || roleMatch;
    });
  }, [users, searchTerm]);

  // Mostrar loading enquanto os dados não estão inicializados
  if (!initialized) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-gray-600">Carregando usuários...</span>
        </div>
      </div>
    );
  }

  // Mostrar erro se houve falha no carregamento
  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <div className="text-red-600 mb-2">
            <svg
              className="h-12 w-12 mx-auto"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 15.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>
          <p className="text-red-600 font-medium">
            {error === "Usuário não autenticado"
              ? "Acesso restrito"
              : "Erro ao carregar usuários"}
          </p>
          <p className="text-gray-600 text-sm mt-1">
            {error === "Usuário não autenticado"
              ? "Você precisa estar autenticado para visualizar os usuários"
              : error}
          </p>
          {error !== "Usuário não autenticado" && (
            <button
              onClick={refreshUsers}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
            >
              Tentar novamente
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Users className="h-6 w-6 text-blue-600" />
            </div>

            <div>
              <p className="text-sm text-gray-600">Total de Usuários</p>
              <p className="text-2xl font-bold">{users.length}</p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-100 rounded-lg">
              <Shield className="h-6 w-6 text-red-600" />
            </div>

            <div>
              <p className="text-sm text-gray-600">Administradores</p>
              <p className="text-2xl font-bold">
                {users.filter((u) => u.role === "administrador").length}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <UserIcon className="h-6 w-6 text-green-600" />
            </div>

            <div>
              <p className="text-sm text-gray-600">Outros Usuários</p>
              <p className="text-2xl font-bold">
                {
                  users.filter(
                    (u) => u.role === "gerente" || u.role === "financeiro"
                  ).length
                }
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Users List */}
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row items-center justify-between">
          <CardTitle className="w-full">Lista de Usuários</CardTitle>
          <CardAction className="flex sm:justify-end w-full">
            <div className="relative w-full sm:w-64">
              <UserSearch className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />

              <Input
                type="text"
                placeholder="Pesquisar usuário"
                className="px-1 pl-8"
                value={searchTerm}
                onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
                  setSearchTerm(event.target.value)
                }
              />
            </div>
          </CardAction>
        </CardHeader>

        <CardContent className="flex flex-col gap-4 overflow-y-auto py-1">
          {filteredUsers.map((user) => {
            return (
              <div className="space-y-4" key={user.id}>
                <div
                  className={
                    !user.status
                      ? "bg-gray-100 select-none flex flex-col gap-4 p-4 border border-gray-200 rounded-lg transition-colors md:flex-row md:items-center md:justify-between"
                      : "flex flex-col gap-4 p-4 border border-gray-200 rounded-lg hover:bg-green-50 transition-colors md:flex-row md:items-center md:justify-between"
                  }
                >
                  <div className="flex items-center gap-4 min-w-0 flex-1">
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center gap-1 sm:gap-2">
                        <h4 className="font-medium">{user.nome}</h4>

                        <Badge
                          className={`${getRoleColor(
                            user.role
                          )} hover:bg-zinc-600 hover:text-zinc-200 select-none`}
                          title={
                            user.role === "administrador"
                              ? "Administrador - Acesso total ao sistema"
                              : user.role === "gerente"
                              ? "Gerente - Gerenciamento de clientes e relatórios"
                              : "Financeiro - Acesso a dados financeiros e relatórios"
                          }
                        >
                          <span className="flex items-center gap-1">
                            {getRoleIcon(user.role)}
                            <span className="hidden sm:block">
                              {user.role === "administrador"
                                ? "Administrador"
                                : user.role === "gerente"
                                ? "Gerente"
                                : "Financeiro"}
                            </span>
                          </span>
                        </Badge>
                      </div>

                      <div className="flex flex-col items-start text-sm text-gray-600 lg:flex-row lg:gap-4">
                        <span className="flex items-center gap-1 min-w-0 max-w-full">
                          <Mail className="h-4 w-4 flex-shrink-0" />
                          <span className="truncate">{user.email}</span>
                        </span>

                        <span className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          <span>Criado em</span>
                          {formatDate(user.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-row gap-2 flex-shrink-0">
                    {/* Só mostrar botão de edição se não for o próprio usuário logado e ele está ativo */}
                    {currentUser?.id !== user.id && user.status && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(user)}
                        className="flex-1 md:w-auto md:px-3"
                      >
                        <Edit />
                        <span>Editar</span>
                      </Button>
                    )}

                    {!user.status && (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1 md:w-auto md:px-3 text-blue-600 hover:bg-blue-600 hover:text-white"
                          >
                            <Power />
                            <span>Reativar</span>
                          </Button>
                        </AlertDialogTrigger>

                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>
                              Confirmar Ativação
                            </AlertDialogTitle>

                            <AlertDialogDescription>
                              Tem certeza que deseja reativar o usuário{" "}
                              <strong>{user.nome}</strong>?
                            </AlertDialogDescription>
                          </AlertDialogHeader>

                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>

                            <AlertDialogAction
                              onClick={() => handleActivate(user.id)}
                              className="bg-blue-600 hover:bg-blue-700"
                            >
                              Ativar
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}

                    {/* Só mostrar botão de exclusão se não for o próprio usuário logado e ele está ativo */}
                    {currentUser?.id !== user.id && user.status && (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1 md:w-auto md:px-3 text-red-600 hover:bg-red-600 hover:text-white"
                          >
                            <PowerOff />
                            <span>Desativar</span>
                          </Button>
                        </AlertDialogTrigger>

                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Confirmar Ação</AlertDialogTitle>

                            <AlertDialogDescription>
                              Tem certeza que deseja desativar o usuário{" "}
                              <strong>{user.nome}</strong>?
                            </AlertDialogDescription>
                          </AlertDialogHeader>

                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>

                            <AlertDialogAction
                              onClick={() => handleDelete(user.id)}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              Desativar
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}
                  </div>
                </div>

                {users.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <Users className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>Nenhum usuário encontrado</p>
                  </div>
                )}
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* User Form Modal */}
      {isFormOpen && (
        <UserForm
          user={editingUser}
          onClose={handleCloseForm}
          showAlert={showAlert}
        />
      )}
    </div>
  );
}
