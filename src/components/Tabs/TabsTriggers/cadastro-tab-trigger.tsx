import { UserRoundPlus } from "lucide-react";
import { TabsTrigger } from "../../ui/tabs";

export function CadastroTabTrigger() {
  return (
    <TabsTrigger
      value="cadastro-cliente"
      className="
        bg-gray-100 border border-gray-300 text-gray-600
        hover:bg-gray-200 hover:border-gray-400
        data-[state=active]:bg-amber-200 data-[state=active]:border-amber-900 data-[state=active]:text-gray-900
        text-sm rounded-md flex-col sm:flex-row gap-1 py-2 px-2 h-auto min-h-[2.5rem]
      "
    >
      <UserRoundPlus className="w-4 h-4" />
      <span className="text-xs sm:text-sm">Cadastro</span>
    </TabsTrigger>
  );
}
