import { BarChart3 } from "lucide-react";
import { TabsTrigger } from "../../ui/tabs";

export function DashboardTabTrigger() {
  return (
    <TabsTrigger
      value="dashboard"
      className="
        bg-gray-100 border border-gray-300 text-gray-600
        hover:bg-gray-200 hover:border-gray-400
        data-[state=active]:bg-blue-200 data-[state=active]:border-blue-900 data-[state=active]:text-gray-900
        text-sm rounded-md flex-col sm:flex-row gap-1 py-2 px-2 h-auto min-h-[2.5rem]
      "
    >
      <BarChart3 className="w-4 h-4" />
      <span className="text-xs sm:text-sm">Dashboard</span>
    </TabsTrigger>
  );
}
