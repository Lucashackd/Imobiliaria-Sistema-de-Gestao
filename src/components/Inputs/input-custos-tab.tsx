import { Paperclip, FileText, X, Download } from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Select } from "../ui/select";
import {
  formatCurrencyInput,
  unformatCurrencyAsInteger,
} from "../../lib/formatters";
import { comprovantesService } from "../../services/firebase-comprovantes";
import { useFormCadastro } from "../../contexts/form-cadastro-context";

type inputCustosProps = {
  title: string;
  comprovanteId: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  // Novas props para comprovantes
  currentFile?: File | null;
  onFileSelect?: (file: File | null) => void;
  onFileRemove?: () => void;
  // Para comprovantes existentes (edição)
  existingUrl?: string;
  existingFileName?: string;
  existingUploadDate?: Date;
  // Para controle de mudança de valor
  valueChanged?: boolean;
  // Para controle de download
  disableDownload?: boolean;
  // Para controle do pagador
  pagador?: string;
  onPagadorChange?: (pagador: string) => void;
  // Para passar erros externos (usado no modal de edição)
  externalErrors?: Record<string, string>;
};

export const InputCustosTab = (props: inputCustosProps) => {
  const { errors: contextErrors } = useFormCadastro();

  // Usar erros externos se fornecidos, caso contrário usar contexto
  const errors = props.externalErrors || contextErrors;

  // Verificar se há valor no campo
  const hasValue = props.value && parseFloat(props.value) > 0;

  // Campos que não exigem comprovantes
  const camposNaoObrigatorios = [
    "agua",
    "cartaoCredito",
    "chequeEspecial",
    "contaCaixa",
  ];

  const isComprovanteObrigatorio =
    hasValue && !camposNaoObrigatorios.includes(props.comprovanteId);
  const isPagadorObrigatorio = hasValue;

  // Verificar se há erro de comprovante
  const comprovanteError = errors[`${props.comprovanteId}_comprovante`];
  const pagadorError = errors[`${props.comprovanteId}_pagador`];

  // Determinar se deve mostrar borda vermelha no input
  const hasInputError =
    isComprovanteObrigatorio && !props.currentFile && !props.existingUrl; // Função para exibir o valor corretamente
  const getDisplayValue = () => {
    const value = props.value || "0";
    // O valor já vem em centavos do edit modal, então convertemos para decimal e formatamos
    const centavos = parseInt(value) || 0;
    const decimal = centavos / 100;

    return decimal.toLocaleString("pt-BR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const attachFile = () => {
    if (props.currentFile) {
      props.onFileRemove?.();
    } else {
      const input = document.getElementById(props.comprovanteId);
      if (input) {
        input.click();
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    props.onFileSelect?.(file);
    e.target.value = "";
  };

  const handleValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    const formatted = formatCurrencyInput(rawValue);
    const unformatted = unformatCurrencyAsInteger(formatted);
    props.onChange(unformatted);
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    // Selecionar o texto ao invés de apagar
    e.target.select();
  };

  const formatFileName = (fileName: string, maxLength: number = 20) => {
    if (fileName.length <= maxLength) return fileName;

    const lastDotIndex = fileName.lastIndexOf(".");
    if (lastDotIndex === -1) {
      return fileName.substring(0, maxLength - 3) + "...";
    }

    const name = fileName.substring(0, lastDotIndex);
    const extension = fileName.substring(lastDotIndex);
    const availableLength = maxLength - extension.length - 3;

    if (availableLength <= 0) {
      return "..." + extension;
    }

    return name.substring(0, availableLength) + "..." + extension;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const formatUploadDate = (date: Date) => {
    return new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  const downloadExisting = async () => {
    if (props.disableDownload) {
      return;
    }

    if (props.existingUrl) {
      try {
        const fileName = props.existingFileName || `${props.title}_comprovante`;
        await comprovantesService.downloadComprovante(
          props.existingUrl,
          fileName
        );
      } catch {
        window.open(props.existingUrl, "_blank");
      }
    }
  };

  return (
    <div className="flex flex-col gap-0.5 p-2 rounded-md shadow">
      <Label htmlFor={props.title}>
        {props.title}
        {isComprovanteObrigatorio && (
          <span className="text-red-500 ml-1">*</span>
        )}
      </Label>

      <div className="flex flex-col gap-1 items-center">
        <Input
          type="text"
          value={getDisplayValue()}
          onChange={handleValueChange}
          onFocus={handleFocus}
          id={props.title}
          placeholder="0,00"
          inputMode="numeric"
          disabled={props.disabled}
          className={hasInputError ? "border-red-500" : ""}
        />

        <Input
          type="file"
          id={props.comprovanteId}
          hidden
          onChange={handleFileChange}
          accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx"
        />

        {/* Mostrar arquivo anexado */}
        {props.currentFile ? (
          // Novo arquivo selecionado
          <div className="w-full h-10 flex items-center gap-2 px-3">
            <FileText className="h-4 w-4 text-green-600 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-green-700">
                {formatFileName(props.currentFile.name)}
              </p>
              <p className="text-xs text-green-600">
                {formatFileSize(props.currentFile.size)} • Novo arquivo
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={attachFile}
              disabled={props.disabled}
              className="h-6 w-6 p-0 text-red-500 hover:text-red-700 hover:bg-red-50 flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        ) : props.existingUrl && !props.valueChanged ? (
          // Arquivo existente
          <div className="w-full h-10 flex items-center gap-2 px-3">
            <FileText className="h-4 w-4 text-blue-600 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-blue-700">
                {props.existingFileName
                  ? formatFileName(props.existingFileName)
                  : "Comprovante atual"}
              </p>
              <p className="text-xs text-blue-600">
                {props.existingUploadDate
                  ? formatUploadDate(props.existingUploadDate)
                  : "Arquivo existente"}
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={downloadExisting}
              disabled={props.disableDownload}
              className={`h-6 w-6 p-0 flex-shrink-0 ${
                props.disableDownload
                  ? "text-gray-400 cursor-not-allowed"
                  : "text-blue-600 hover:text-blue-800 hover:bg-blue-50"
              }`}
              title={
                props.disableDownload
                  ? "Download não permitido"
                  : "Baixar comprovante"
              }
            >
              <Download className="h-3 w-3" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={attachFile}
              disabled={props.disabled}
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
            disabled={props.disabled}
          >
            <Paperclip />
            <span className="font-stretch-condensed">
              {hasValue && !camposNaoObrigatorios.includes(props.comprovanteId)
                ? <span className="text-red-500">Anexar Comprovante *</span>
                : "Anexar Comprovante"}
            </span>
          </Button>
        )}

        {/* Mostrar erro de comprovante */}
        {comprovanteError && (
          <span className="text-red-500 text-xs w-full text-center">
            {comprovanteError}
          </span>
        )}

        {/* Seletor de pagador - só aparece se há valor no campo */}
        {hasValue && (
          <div className="w-full space-y-1">
            <Label
              htmlFor={`${props.comprovanteId}_pagador`}
              className="text-xs"
            >
              Pagador{" "}
              {isPagadorObrigatorio && <span className="text-red-500">*</span>}
            </Label>
            <Select
              id={`${props.comprovanteId}_pagador`}
              value={props.pagador || ""}
              onChange={(e) => props.onPagadorChange?.(e.target.value)}
              disabled={props.disabled}
              className={`w-full ${pagadorError ? "border-red-500" : ""}`}
            >
              <option value="">Selecione o pagador</option>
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
