import { useAuth } from "@/contexts/auth-context";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function UserInfo() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <Card className="mb-6">
      <CardHeader>
        <h3 className="text-lg font-semibold">Informações do Usuário</h3>
      </CardHeader>

      <CardContent className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="font-medium">Nome:</span>

          <span>{user.nome}</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="font-medium">Email:</span>

          <span>{user.email}</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="font-medium">Nível:</span>

          <Badge
            variant={user.role === "administrador" ? "default" : "secondary"}
          >
            {user.role === "administrador"
              ? "Administrador"
              : user.role === "gerente"
              ? "Gerente"
              : "Financeiro"}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}
