import { Header } from "../components/Headers/header";
import { CadastroClienteTab } from "./tabs/clientCreate";
import { ListaClientes } from "./tabs/clientList";
import { AdminTab } from "./tabs/adminPanel";
import { Dashboard } from "./tabs/dashboard";
import { Tabs, TabsList } from "../components/ui/tabs";
import { useAuth } from "@/contexts/auth-context";
import { CadastroTabTrigger } from "../components/Tabs/TabsTriggers/cadastro-tab-trigger";
import { DashboardTabTrigger } from "../components/Tabs/TabsTriggers/dashboard-tab-trigger";
import { ClientesTabTrigger } from "../components/Tabs/TabsTriggers/clientes-tab-trigger";
import { AdminTabTrigger } from "../components/Tabs/TabsTriggers/admin-tab-trigger";

export function HomePage() {
  const { user } = useAuth();

  return (
    <div className="antialised">
      <header className="mb-6">
        <Header />
      </header>

      <main className="flex flex-col mx-auto container px-3 md:px-0 mb-6">
        <Tabs defaultValue="dashboard" className="w-full">
          <TabsList
            className={`h-auto grid w-full gap-1 bg-transparent mb-6 p-1 ${
              user?.role === "administrador" ? "grid-cols-4" : "grid-cols-3"
            }`}
          >
            <DashboardTabTrigger />

            <CadastroTabTrigger />

            <ClientesTabTrigger />

            {user?.role === "administrador" && <AdminTabTrigger />}
          </TabsList>

          <Dashboard />

          <CadastroClienteTab />

          <ListaClientes />

          {user?.role === "administrador" && <AdminTab />}
        </Tabs>
      </main>
    </div>
  );
}
