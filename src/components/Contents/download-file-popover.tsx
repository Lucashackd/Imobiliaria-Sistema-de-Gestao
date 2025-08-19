import { Button } from "@/components/ui/button";
import { FileText, FileSpreadsheet } from "lucide-react";
import { useClientes } from "../../contexts/cliente-context";
import { useAuth } from "@/contexts/auth-context";
import { PDFGenerator } from "../../lib/pdf";
import { ExcelGenerator } from "../../lib/excel";

export function DownloadFilePopover() {
  const { clientes } = useClientes();
  const { user } = useAuth();

  const handleDownloadPDF = async () => {
    if (!user) {
      console.error("Usuário não autenticado");
      return;
    }

    try {
      await PDFGenerator.generateAndDownload({
        isIndividual: false,
        clientes,
        user,
      });
    } catch (error) {
      console.error("Erro ao gerar PDF:", error);
    }
  };

  const handleDownloadExcel = async () => {
    if (!user) {
      console.error("Usuário não autenticado");
      return;
    }

    try {
      await ExcelGenerator.generateAndDownload(
        {
          clientes,
          user,
        },
        {
          onSuccess: () => {},
          onError: (error) => console.error("Erro ao gerar Excel:", error),
        }
      );
    } catch (error) {
      console.error("Erro ao gerar Excel:", error);
    }
  };

  return (
    <div className="flex flex-col gap-3 p-1">
      <h4 className="font-medium text-sm text-center">
        Baixe o relatório como:
      </h4>

      <div className="flex flex-row gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={handleDownloadPDF}
          className="flex flex-1 items-center gap-2 justify-start bg-red-200 hover:bg-red-300"
        >
          <FileText size={16} />
          PDF
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={handleDownloadExcel}
          className="flex flex-1 items-center gap-2 justify-start bg-green-200 hover:bg-green-300"
        >
          <FileSpreadsheet size={16} />
          Excel
        </Button>
      </div>
    </div>
  );
}
