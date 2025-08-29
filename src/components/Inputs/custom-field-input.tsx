import { useState } from "react";
import { Paperclip, FileText, X, Download, Trash2, Edit2 } from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Select } from "../ui/select";
import {
  formatCurrencyInput,
  unformatCurrencyAsInteger,
} from "../../lib/formatters";
import { useFormCadastro } from "../../contexts/form-cadastro-context";
import type { CampoCustomizado } from "../../contexts/form-cadastro-context";

interface CustomFieldInputProps {
  campo: CampoCustomizado;
  disabled?: boolean;
  disableDownload?: boolean;
  currentFile?: File | null;
  existingUrl?: string;
  existingFileName?: string;
  existingUploadDate?: Date;
  externalErrors?: Record<string, string>;
}

export const CustomFieldInput = ({
  campo,
  disabled = false,
  disableDownload = false,
  currentFile,
  existingUrl,
  existingFileName,
  existingUploadDate,
  externalErrors,
}: CustomFieldInputProps) => {
  const {
    errors: contextErrors,
    setComprovante,
    removeComprovante,
    removerCampoCustomizado,
    atualizarCampoCustomizado,
  } = useFormCadastro();

  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(campo.nome);

  // Usar erros externos se fornecidos, caso contrário usar contexto
  const errors = externalErrors || contextErrors;

  // Verificar se há valor no campo
  const hasValue = campo.valor && parseFloat(campo.valor) > 0;

  // Campos que não exigem comprovantes
  const camposNaoObrigatorios = [
    "agua",
    "cartaoCredito",
    "chequeEspecial",
    "contaCaixa",
  ];

  const isComprovanteObrigatorio =
    hasValue && !camposNaoObrigatorios.includes(campo.id);
  const isPagadorObrigatorio = hasValue;

  // Verificar se há erro de comprovante
  const comprovanteError = errors[`${campo.id}_comprovante`];
  const pagadorError = errors[`${campo.id}_pagador`];

  // Determinar se deve mostrar borda vermelha no input
  const hasInputError =
    isComprovanteObrigatorio && !currentFile && !existingUrl;

  // Função para exibir o valor corretamente
  const getDisplayValue = () => {
    const value = campo.valor || "0";
    // O valor já vem em centavos do edit modal, então convertemos para decimal e formatamos
    const centavos = parseInt(value) || 0;
    const decimal = centavos / 100;

    return decimal.toLocaleString("pt-BR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const attachFile = () => {
    if (currentFile) {
      removeComprovante(campo.id);
    } else {
      const input = document.getElementById(campo.id);
      if (input) {
        input.click();
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setComprovante(campo.id, file);
    e.target.value = "";
  };

  const handleValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    const formatted = formatCurrencyInput(rawValue);
    const unformatted = unformatCurrencyAsInteger(formatted);
    atualizarCampoCustomizado(campo.id, { valor: unformatted });
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    // Selecionar o texto ao invés de apagar
    e.target.select();
  };

  const formatFileName = (fileName: string, maxLength: number = 20) => {
    if (fileName.length <= maxLength) return fileName;
    const extension = fileName.split(".").pop();
    const nameWithoutExt = fileName.substring(0, fileName.lastIndexOf("."));
    const truncatedName = nameWithoutExt.substring(
      0,
      maxLength - extension!.length - 4
    );
    return `${truncatedName}...${extension}`;
  };

  const downloadExistingFile = async () => {
    if (!existingUrl || disableDownload) return;

    try {
      const response = await fetch(existingUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = existingFileName || "documento";
      document.body.appendChild(link);
      link.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(link);
    } catch (error) {
      console.error("Erro ao fazer download:", error);
    }
  };

  const handleNameEdit = () => {
    if (tempName.trim() && tempName !== campo.nome) {
      atualizarCampoCustomizado(campo.id, { nome: tempName.trim() });
    } else {
      setTempName(campo.nome);
    }
    setIsEditingName(false);
  };

  const handleRemoveField = () => {
    if (confirm(`Tem certeza que deseja remover o campo "${campo.nome}"?`)) {
      removerCampoCustomizado(campo.id);
    }
  };

  return (
    <div className="flex flex-col gap-2 p-4 border rounded-lg bg-gray-50">
      {/* Header com nome do campo e botões de ação */}
      <div className="flex items-center justify-between gap-2">
        {isEditingName ? (
          <div className="flex-1 flex gap-2">
            <Input
              value={tempName}
              onChange={(e) => setTempName(e.target.value)}
              onBlur={handleNameEdit}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleNameEdit();
                if (e.key === "Escape") {
                  setTempName(campo.nome);
                  setIsEditingName(false);
                }
              }}
              className="text-sm font-medium"
              autoFocus
              maxLength={50}
            />
          </div>
        ) : (
          <div className="flex-1 flex items-center gap-2">
            <Label className="text-sm font-medium text-gray-900">
              {campo.nome}
            </Label>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsEditingName(true)}
              className="h-6 w-6 p-0 text-gray-500 hover:text-gray-700"
              disabled={disabled}
            >
              <Edit2 className="h-3 w-3" />
            </Button>
          </div>
        )}

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleRemoveField}
          className="h-6 w-6 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
          disabled={disabled}
          title="Remover campo"
        >
          <Trash2 className="h-3 w-3" />
        </Button>
      </div>

      {/* Input de valor */}
      <div className="flex flex-col gap-1">
        <Input
          type="text"
          value={getDisplayValue()}
          onChange={handleValueChange}
          onFocus={handleFocus}
          id={campo.nome}
          placeholder="0,00"
          inputMode="numeric"
          disabled={disabled}
          className={hasInputError ? "border-red-500" : ""}
        />

        <Input
          type="file"
          id={campo.id}
          hidden
          onChange={handleFileChange}
          accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx"
        />

        {/* Mostrar arquivo anexado */}
        {currentFile ? (
          // Novo arquivo selecionado
          <div className="w-full h-10 flex items-center gap-2 px-3">
            <FileText className="h-4 w-4 text-green-600 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-green-700">
                {formatFileName(currentFile.name)}
              </p>
            </div>
            <Button
              type="button"
              onClick={attachFile}
              variant="ghost"
              disabled={disabled}
              className="h-6 w-6 p-0 text-gray-500 hover:text-gray-700 hover:bg-gray-50 flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        ) : existingUrl ? (
          // Arquivo existente no storage
          <div className="w-full h-10 flex items-center gap-2 px-3">
            <FileText className="h-4 w-4 text-blue-600 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-blue-700">
                {formatFileName(existingFileName || "documento")}
              </p>
              {existingUploadDate && (
                <p className="text-xs text-gray-500">
                  {existingUploadDate.toLocaleDateString("pt-BR")}
                </p>
              )}
            </div>
            {!disableDownload && (
              <Button
                type="button"
                onClick={downloadExistingFile}
                variant="ghost"
                className="h-6 w-6 p-0 text-blue-600 hover:text-blue-700 hover:bg-blue-50 flex-shrink-0"
              >
                <Download className="h-3 w-3" />
              </Button>
            )}
            <Button
              type="button"
              onClick={attachFile}
              variant="ghost"
              disabled={disabled}
              className="h-6 w-6 p-0 text-gray-500 hover:text-gray-700 hover:bg-gray-50 flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Paperclip className="h-3 w-3" />
            </Button>
          </div>
        ) : (
          // Sem arquivo
          <Button
            type="button"
            onClick={attachFile}
            variant={isComprovanteObrigatorio ? "outline" : "secondary"}
            className={`w-full h-10 ${
              isComprovanteObrigatorio ? "border-red-500" : ""
            }`}
            disabled={disabled}
          >
            <Paperclip />
            <span className="font-stretch-condensed">
              {hasValue && !camposNaoObrigatorios.includes(campo.id)
                ? <span className="text-red-500">Anexar Comprovante *</span>
                : "Anexar Comprovante"}
            </span>
          </Button>
        )}

        {comprovanteError && (
          <span className="text-red-500 text-xs w-full text-center">
            {comprovanteError}
          </span>
        )}

        {/* Seletor de pagador */}
        {isPagadorObrigatorio && (
          <div className="flex flex-col gap-1">
            <Label className="text-xs text-gray-600">Quem paga? *</Label>
            <Select
              value={campo.pagador}
              onChange={(e) =>
                atualizarCampoCustomizado(campo.id, {
                  pagador: (e.target as HTMLSelectElement).value,
                })
              }
              disabled={disabled}
              className={pagadorError ? "border-red-500" : ""}
            >
              <option value="">Selecione...</option>
              <option value="imobiliaria">Imobiliária</option>
              <option value="construtora">Construtora</option>
              <option value="corretor">Corretor</option>
              <option value="cliente">Cliente</option>
            </Select>
            {pagadorError && (
              <span className="text-red-500 text-xs w-full text-center">
                {pagadorError}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
