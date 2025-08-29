import { useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ForgotPasswordModal } from "@/components/Auth/forgot-password-modal";

export function LoginScreen() {
  const { login, isLoading, error, clearError } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [validationError, setValidationError] = useState("");
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  const companyLogo = import.meta.env.VITE_PUBLIC_LOGO_LIGHT_URL;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError("");
    clearError(); // Limpar erros anteriores do contexto

    if (!email || !password) {
      setValidationError("Por favor, preencha todos os campos");
      return;
    }

    await login(email, password);
    // O erro, se houver, será exibido pelo contexto
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-300 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-2xl border-0">
        <CardHeader className="space-y-6 text-center pb-8">
          <div className="mx-auto">
            <img
              src={companyLogo}
              alt="Sistema de Gestão"
              className="w-full h-auto mx-auto mb-2"
            />

            <h1 className="text-2xl font-bold text-gray-800">
              Sistema de Gestão
            </h1>

            <p className="text-orange-600 font-medium">Gestão de Clientes</p>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>

              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-12"
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>

              <Input
                id="password"
                type="password"
                placeholder="Sua senha"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-12"
                disabled={isLoading}
              />
            </div>

            {(error || validationError) && (
              <div className="text-red-500 text-sm text-center">
                {error || validationError}
              </div>
            )}

            <Button type="submit" className="w-full h-12" disabled={isLoading}>
              {isLoading ? "Entrando..." : "Entrar"}
            </Button>
          </form>

          <div className="text-center">
            <button
              type="button"
              onClick={() => setShowForgotPassword(true)}
              className="text-sm text-orange-600 hover:text-orange-700 underline hover:cursor-pointer"
              disabled={isLoading}
            >
              Esqueceu sua senha?
            </button>
          </div>
        </CardContent>
      </Card>

      <ForgotPasswordModal
        open={showForgotPassword}
        onOpenChange={setShowForgotPassword}
      />
    </div>
  );
}
