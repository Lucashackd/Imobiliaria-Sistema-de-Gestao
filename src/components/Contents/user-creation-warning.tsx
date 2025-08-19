import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { AlertTriangle } from "lucide-react";

interface UserCreationWarningProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  userName: string;
}

export function UserCreationWarning({
  isOpen,
  onConfirm,
  onCancel,
  userName,
}: UserCreationWarningProps) {
  return (
    <AlertDialog open={isOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            Confirmar Criação de Usuário
          </AlertDialogTitle>
          <AlertDialogDescription className="space-y-3">
            <p>
              Você está prestes a criar o usuário:{" "}
              <span className="font-semibold">{userName}</span>
            </p>
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
              <p className="text-amber-800 text-sm">
                <strong>⚠️ Aviso Importante:</strong>
              </p>
              <p className="text-amber-800 text-sm mt-1">
                Devido às limitações de segurança do Firebase, você será{" "}
                <strong>temporariamente deslogado</strong> durante o processo de
                criação do usuário.
              </p>
              <p className="text-amber-800 text-sm mt-2">
                Após a criação, você precisará fazer login novamente com suas
                credenciais para continuar usando o sistema.
              </p>
            </div>
            <p className="text-gray-600">
              Deseja continuar com a criação do usuário?
            </p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onCancel}>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="bg-amber-600 hover:bg-amber-700"
          >
            Sim, Criar Usuário
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
