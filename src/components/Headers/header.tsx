import { LogOut } from "lucide-react";
import { Button } from "../ui/button";
import { Separator } from "../ui/separator";
import { useAuth } from "@/contexts/auth-context";

export function Header() {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  const companyLogo = import.meta.env.VITE_PUBLIC_LOGO_DARK_URL;
  const CompanyMobileLogo = import.meta.env.VITE_PUBLIC_LOGO_MOBILE_URL;

  return (
    <div className="bg-zinc-950 drop-shadow-lg text-white">
      <div className="container m-auto h-16 sm:h-20 flex justify-between px-3 md:px-0 py-2 select-none">
        <div className="flex gap-4 items-center flex-1">
          <img
            src={companyLogo}
            alt="Logo"
            className="max-h-full w-auto hidden md:block max-w-96"
          />

          <img
            src={CompanyMobileLogo}
            alt="Logo"
            className="max-h-full w-auto block md:hidden"
          />

          <Separator
            orientation="vertical"
            className="bg-zinc-600 hidden lg:block"
          />

          <h1 className="font-bold text-xl shrink text-nowrap hidden lg:block">
            Sistema de Gestão
          </h1>
        </div>

        <div className="flex items-center gap-2 sm:gap-4 flex-1 justify-end">
          <div className="text-right">
            <p className="text-xs sm:text-base text-wrap">Olá, {user?.nome}!</p>

            {user?.role === "administrador" && (
              <p className="text-xs text-[#C89856]">Administrador</p>
            )}
          </div>

          <Button
            className="md:w-auto md:px-3"
            variant={"secondary"}
            size={"icon"}
            onClick={handleLogout}
            title="Sair do sistema"
          >
            <LogOut />

            <span className="hidden md:block">Sair</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
