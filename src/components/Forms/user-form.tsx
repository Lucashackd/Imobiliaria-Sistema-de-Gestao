import { useState, useEffect } from "react";
import { useUserManagement } from "@/contexts/user-management-context";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { X, Save, User as UserIcon } from "lucide-react";
import { UserCreationWarning } from "@/components/Contents/user-creation-warning";
import type { User } from "@/types/auth";

interface UserFormProps {
  user?: User | null;
  onClose: () => void;
  showAlert?: (type: "success" | "error", message: string) => void;
}

export function UserForm({ user, onClose, showAlert }: UserFormProps) {
  const { addUser, updateUser } = useUserManagement();
  const [formData, setFormData] = useState({
    nome: "",
    email: "",
    role: "financeiro" as "administrador" | "gerente" | "financeiro",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [showWarning, setShowWarning] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        nome: user.nome,
        email: user.email,
        role: user.role,
      });
    }
  }, [user]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.nome.trim()) {
      newErrors.nome = "Nome é obrigatório";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email é obrigatório";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Email inválido";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    // Se estiver criando um novo usuário, mostrar aviso antes de prosseguir
    if (!user) {
      setShowWarning(true);
      return;
    }

    // Se estiver editando usuário existente, prosseguir normalmente
    await performUserSave();
  };

  const performUserSave = async () => {
    setIsLoading(true);

    try {
      if (user) {
        // Editando usuário existente
        const success = await updateUser(user.id, formData);
        if (success && showAlert) {
          showAlert("success", "Usuário atualizado com sucesso!");
        } else if (!success && showAlert) {
          showAlert("error", "Erro ao atualizar usuário. Tente novamente.");
        }
      } else {
        // Criando novo usuário com senha padrão
        const userDataWithPassword = {
          ...formData,
          senha: "123456", // Senha padrão
          status: true, // Usuário ativo por padrão
        };
        const newUser = await addUser(userDataWithPassword);
        if (newUser && showAlert) {
          showAlert("success", "Usuário criado com sucesso!");
        } else if (!newUser && showAlert) {
          showAlert("error", "Erro ao criar usuário. Tente novamente.");
        }
      }

      onClose();
    } catch (error) {
      console.error("Erro ao salvar usuário:", error);
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Erro inesperado ao salvar usuário.";
      if (showAlert) {
        showAlert("error", errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmCreation = () => {
    setShowWarning(false);
    performUserSave();
  };

  const handleCancelCreation = () => {
    setShowWarning(false);
  };
  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
        <Card className="border-0">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <div className="flex items-center gap-2">
              <UserIcon className="h-5 w-5" />

              <h3 className="text-lg font-semibold">
                {user ? "Editar Usuário" : "Adicionar Usuário"}
              </h3>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="h-8 w-8 p-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nome">Nome Completo</Label>

                <Input
                  id="nome"
                  type="text"
                  value={formData.nome}
                  onChange={(e) => handleInputChange("nome", e.target.value)}
                  placeholder="Digite o nome completo"
                  className={errors.nome ? "border-red-500" : ""}
                />

                {errors.nome && (
                  <p className="text-sm text-red-500">{errors.nome}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>

                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  placeholder="Digite o email"
                  className={errors.email ? "border-red-500" : ""}
                />

                {user && (
                  <div className="w-full h-fit bg-amber-50 border border-amber-200 rounded-md px-2 py-1 text-justify">
                    <p className="text-sm text-amber-800">
                      🏃 <strong>Logout:</strong> Por questões de segurança você
                      será deslogado do sistema ao alterar o email.
                    </p>
                    <p className="text-sm text-amber-800">
                      🔐 <strong>Senha padrão:</strong> O usuário receberá a
                      senha <strong>123456</strong> e será solicitado a
                      alterá-la no próximo login.
                    </p>
                  </div>
                )}

                {errors.email && (
                  <p className="text-sm text-red-500">{errors.email}</p>
                )}
              </div>

              {/* Informação sobre senha padrão para novos usuários */}
              {!user && (
                <div className="space-y-2">
                  <div className="bg-amber-50 border border-amber-200 rounded-md p-3">
                    <p className="text-sm text-amber-800">
                      🔐 <strong>Senha padrão:</strong> O usuário receberá a
                      senha "123456" e será solicitado a alterá-la no primeiro
                      login.
                    </p>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="role">Tipo de Usuário</Label>

                <select
                  id="role"
                  value={formData.role}
                  onChange={(e) => handleInputChange("role", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="financeiro">Financeiro</option>
                  <option value="gerente">Gerente</option>
                  <option value="administrador">Administrador</option>
                </select>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  className="flex-1"
                >
                  Cancelar
                </Button>

                <Button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 flex items-center gap-2"
                >
                  <Save className="h-4 w-4" />
                  {isLoading ? "Salvando..." : user ? "Atualizar" : "Criar"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      <UserCreationWarning
        isOpen={showWarning}
        onConfirm={handleConfirmCreation}
        onCancel={handleCancelCreation}
        userName={formData.nome || formData.email}
      />
    </div>
  );
}
