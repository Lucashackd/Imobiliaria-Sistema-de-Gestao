import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { useFormCadastro } from "../../contexts/form-cadastro-context";

interface AddCustomFieldButtonProps {
  categoria: "processo" | "venda";
}

export function AddCustomFieldButton({ categoria }: AddCustomFieldButtonProps) {
  const { adicionarCampoCustomizado } = useFormCadastro();
  const [isOpen, setIsOpen] = useState(false);
  const [nomeCampo, setNomeCampo] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (nomeCampo.trim()) {
      adicionarCampoCustomizado(nomeCampo.trim(), categoria);
      setNomeCampo("");
      setIsOpen(false);
    }
  };

  const handleClose = () => {
    setNomeCampo("");
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className="w-full h-auto min-h-[120px] border-2 border-dashed border-gray-300 hover:border-gray-400 hover:bg-gray-50 flex flex-col items-center justify-center gap-2 text-gray-600 hover:text-gray-700"
        >
          <Plus className="h-6 w-6" />
          <span className="text-sm font-medium">Adicionar Campo</span>
        </Button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            Adicionar Campo Personalizado -{" "}
            {categoria === "processo"
              ? "Custos do Processo"
              : "Custos de Venda"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="nome-campo">Nome do Campo</Label>
            <Input
              id="nome-campo"
              type="text"
              placeholder="Ex: Taxa de Documentação"
              value={nomeCampo}
              onChange={(e) => setNomeCampo(e.target.value)}
              maxLength={50}
              autoFocus
            />
          </div>

          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={!nomeCampo.trim()}>
              Adicionar
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
