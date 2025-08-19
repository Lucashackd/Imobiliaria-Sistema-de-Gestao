import { useState } from "react";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { TabsContent } from "../ui/tabs";
import { Paperclip, FileText, X } from "lucide-react";
import { useFormCadastro } from "../../contexts/form-cadastro-context";
import {
  formatCPF,
  formatPhone,
  validateCPF,
  unformatCPF,
} from "../../lib/formatters";
import { Separator } from "../ui/separator";

export function ClienteForm() {
  const {
    formData,
    updateFormData,
    errors,
    hasFieldError,
    comprovantes,
    setComprovante,
  } = useFormCadastro();
  const [cpfError, setCpfError] = useState<string | null>(null);

  const handleCPFChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCPF(e.target.value);
    updateFormData("cpf", formatted);

    // Verificar se tem 11 dígitos e validar
    const unformatted = unformatCPF(formatted);
    if (unformatted.length === 11) {
      if (!validateCPF(formatted)) {
        setCpfError("CPF inválido");
      } else {
        setCpfError(null);
      }
    } else {
      setCpfError(null);
    }
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhone(e.target.value);
    updateFormData("telefone", formatted);
  };

  // Função para lidar com anexo de documentos
  const handleDocumentUpload = (docType: string) => {
    const input = document.getElementById(`file_${docType}`);
    if (input) {
      input.click();
    }
  };

  const handleFileChange = (
    docType: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0] || null;
    setComprovante(docType, file);
    e.target.value = "";
  };

  const removeDocument = (docType: string) => {
    setComprovante(docType, null);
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

  return (
    <TabsContent
      value="dados_cliente"
      className="grid grid-cols-1 gap-2.5 xl:grid-cols-4 lg:grid-cols-3 md:grid-cols-2"
    >
      <div className="flex flex-col gap-0.5">
        <Label htmlFor="nome_cliente">Nome do Cliente *</Label>

        <Input
          type="text"
          placeholder="Fulano da Silva"
          id="nome_cliente"
          value={formData.nome}
          onChange={(e) => updateFormData("nome", e.target.value)}
          className={hasFieldError("nome") ? "border-red-500" : ""}
        />
        {errors.nome && (
          <span className="text-red-500 text-xs mt-1">{errors.nome}</span>
        )}
      </div>

      <div className="flex flex-col gap-0.5">
        <Label htmlFor="cpf_cliente">CPF *</Label>

        <Input
          type="text"
          placeholder="000.000.000-00"
          id="cpf_cliente"
          value={formData.cpf}
          onChange={handleCPFChange}
          maxLength={14}
          className={hasFieldError("cpf") || cpfError ? "border-red-500" : ""}
        />
        {(errors.cpf || cpfError) && (
          <span className="text-red-500 text-xs mt-1">
            {errors.cpf || cpfError}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-0.5">
        <Label htmlFor="telefone_cliente">Telefone *</Label>

        <Input
          type="text"
          placeholder="(00) 00000-0000"
          id="telefone_cliente"
          value={formData.telefone}
          onChange={handlePhoneChange}
          maxLength={15}
          className={hasFieldError("telefone") ? "border-red-500" : ""}
        />
        {errors.telefone && (
          <span className="text-red-500 text-xs mt-1">{errors.telefone}</span>
        )}
      </div>

      <div className="flex flex-col gap-0.5">
        <Label htmlFor="nome_construtora">Nome da Construtora *</Label>

        <Input
          type="text"
          placeholder="Construtora de Tal"
          id="nome_construtora"
          value={formData.construtora}
          onChange={(e) => updateFormData("construtora", e.target.value)}
          className={hasFieldError("construtora") ? "border-red-500" : ""}
        />
        {errors.construtora && (
          <span className="text-red-500 text-xs mt-1">
            {errors.construtora}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-0.5 xl:col-span-4 lg:col-span-2 md:col-span-2">
        <Label htmlFor="empresa_parceira">Empresa Parceira</Label>

        <Input
          type="text"
          placeholder="Autopreenchido com o nome da construtora"
          id="empresa_parceira"
          readOnly
          disabled
          value={formData.construtora}
        />
      </div>

      <Separator className="my-4 col-span-1 md:col-span-2 lg:col-span-3 xl:col-span-4" />

      {/* Seção de Documentos Obrigatórios */}
      <div className="xl:col-span-4 lg:col-span-3 md:col-span-2">
        {/* <h3 className="text-base font-semibold mb-4">Documentos</h3> */}
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-5 lg:grid-cols-3 md:grid-cols-2">
          {/* Procuração do Vendedor */}
          <div className="flex flex-col gap-0.5">
            <Label htmlFor="procuracao_vendedor">Procuração *</Label>
            <div className="flex flex-col gap-1">
              <Input
                type="file"
                id="file_procuracao_vendedor"
                hidden
                onChange={(e) => handleFileChange("procuracao_vendedor", e)}
                accept=".pdf,.jpg,.jpeg,.png"
              />
              {comprovantes.procuracao_vendedor ? (
                // Arquivo anexado
                <div className="w-full h-10 flex items-center gap-2 px-3 border rounded-md">
                  <FileText className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-green-700">
                      {formatFileName(comprovantes.procuracao_vendedor.name)}
                    </p>
                    <p className="text-xs text-green-600">
                      {formatFileSize(comprovantes.procuracao_vendedor.size)} •
                      Novo arquivo
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeDocument("procuracao_vendedor")}
                    className="h-6 w-6 p-0 text-red-500 hover:text-red-700 hover:bg-red-50 flex-shrink-0"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ) : (
                // Botão para anexar
                <Button
                  type="button"
                  onClick={() => handleDocumentUpload("procuracao_vendedor")}
                  variant="outline"
                  className={`w-full h-10 ${
                    errors.procuracao_vendedor ? "border-red-500" : ""
                  }`}
                >
                  <Paperclip className="mr-2 h-4 w-4" />
                  Anexar Documento
                </Button>
              )}
              {errors.procuracao_vendedor && (
                <span className="text-red-500 text-xs text-center">
                  {errors.procuracao_vendedor}
                </span>
              )}
            </div>
          </div>

          {/* Cessão de Direitos */}
          <div className="flex flex-col gap-0.5">
            <Label htmlFor="cessaoDireitos">Cessão de Direitos *</Label>
            <div className="flex flex-col gap-1">
              <Input
                type="file"
                id="file_cessaoDireitos"
                hidden
                onChange={(e) => handleFileChange("cessaoDireitos", e)}
                accept=".pdf,.jpg,.jpeg,.png"
              />
              {comprovantes.cessaoDireitos ? (
                // Arquivo anexado
                <div className="w-full h-10 flex items-center gap-2 px-3 border rounded-md">
                  <FileText className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-green-700">
                      {formatFileName(comprovantes.cessaoDireitos.name)}
                    </p>
                    <p className="text-xs text-green-600">
                      {formatFileSize(comprovantes.cessaoDireitos.size)} • Novo
                      arquivo
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeDocument("cessaoDireitos")}
                    className="h-6 w-6 p-0 text-red-500 hover:text-red-700 hover:bg-red-50 flex-shrink-0"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ) : (
                // Botão para anexar
                <Button
                  type="button"
                  onClick={() => handleDocumentUpload("cessaoDireitos")}
                  variant="outline"
                  className={`w-full h-10 ${
                    errors.cessaoDireitos ? "border-red-500" : ""
                  }`}
                >
                  <Paperclip className="mr-2 h-4 w-4" />
                  Anexar Documento
                </Button>
              )}
              {errors.cessaoDireitos && (
                <span className="text-red-500 text-xs text-center">
                  {errors.cessaoDireitos}
                </span>
              )}
            </div>
          </div>

          {/* RG/CPF/CNH */}
          <div className="flex flex-col gap-0.5">
            <Label htmlFor="rgCpfCnh">RG/CPF/CNH *</Label>
            <div className="flex flex-col gap-1">
              <Input
                type="file"
                id="file_rgCpfCnh"
                hidden
                onChange={(e) => handleFileChange("rgCpfCnh", e)}
                accept=".pdf,.jpg,.jpeg,.png"
              />
              {comprovantes.rgCpfCnh ? (
                // Arquivo anexado
                <div className="w-full h-10 flex items-center gap-2 px-3 border rounded-md">
                  <FileText className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-green-700">
                      {formatFileName(comprovantes.rgCpfCnh.name)}
                    </p>
                    <p className="text-xs text-green-600">
                      {formatFileSize(comprovantes.rgCpfCnh.size)} • Novo
                      arquivo
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeDocument("rgCpfCnh")}
                    className="h-6 w-6 p-0 text-red-500 hover:text-red-700 hover:bg-red-50 flex-shrink-0"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ) : (
                // Botão para anexar
                <Button
                  type="button"
                  onClick={() => handleDocumentUpload("rgCpfCnh")}
                  variant="outline"
                  className={`w-full h-10 ${
                    errors.rgCpfCnh ? "border-red-500" : ""
                  }`}
                >
                  <Paperclip className="mr-2 h-4 w-4" />
                  Anexar Documento
                </Button>
              )}
              {errors.rgCpfCnh && (
                <span className="text-red-500 text-xs text-center">
                  {errors.rgCpfCnh}
                </span>
              )}
            </div>
          </div>

          {/* Conta Caixa */}
          <div className="flex flex-col gap-0.5">
            <Label htmlFor="contaCaixa">Conta Caixa</Label>
            <div className="flex flex-col gap-1">
              <Input
                type="file"
                id="file_contaCaixa"
                hidden
                onChange={(e) => handleFileChange("contaCaixa", e)}
                accept=".pdf,.jpg,.jpeg,.png"
              />
              {comprovantes.contaCaixa ? (
                // Arquivo anexado
                <div className="w-full h-10 flex items-center gap-2 px-3 border rounded-md">
                  <FileText className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-green-700">
                      {formatFileName(comprovantes.contaCaixa.name)}
                    </p>
                    <p className="text-xs text-green-600">
                      {formatFileSize(comprovantes.contaCaixa.size)} • Novo
                      arquivo
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeDocument("contaCaixa")}
                    className="h-6 w-6 p-0 text-red-500 hover:text-red-700 hover:bg-red-50 flex-shrink-0"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ) : (
                // Botão para anexar
                <Button
                  type="button"
                  onClick={() => handleDocumentUpload("contaCaixa")}
                  variant="outline"
                  className={`w-full h-10 ${
                    errors.contaCaixa ? "border-red-500" : ""
                  }`}
                >
                  <Paperclip className="mr-2 h-4 w-4" />
                  Anexar Documento
                </Button>
              )}
              {errors.contaCaixa && (
                <span className="text-red-500 text-xs text-center">
                  {errors.contaCaixa}
                </span>
              )}
            </div>
          </div>

          {/* Certidão de Estado Civil */}
          <div className="flex flex-col gap-0.5">
            <Label htmlFor="certidaoEstadoCivil">
              Certidão de Estado Civil *
            </Label>
            <div className="flex flex-col gap-1">
              <Input
                type="file"
                id="file_certidaoEstadoCivil"
                hidden
                onChange={(e) => handleFileChange("certidaoEstadoCivil", e)}
                accept=".pdf,.jpg,.jpeg,.png"
              />
              {comprovantes.certidaoEstadoCivil ? (
                // Arquivo anexado
                <div className="w-full h-10 flex items-center gap-2 px-3 border rounded-md">
                  <FileText className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-green-700">
                      {formatFileName(comprovantes.certidaoEstadoCivil.name)}
                    </p>
                    <p className="text-xs text-green-600">
                      {formatFileSize(comprovantes.certidaoEstadoCivil.size)} •
                      Novo arquivo
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeDocument("certidaoEstadoCivil")}
                    className="h-6 w-6 p-0 text-red-500 hover:text-red-700 hover:bg-red-50 flex-shrink-0"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ) : (
                // Botão para anexar
                <Button
                  type="button"
                  onClick={() => handleDocumentUpload("certidaoEstadoCivil")}
                  variant="outline"
                  className={`w-full h-10 ${
                    errors.certidaoEstadoCivil ? "border-red-500" : ""
                  }`}
                >
                  <Paperclip className="mr-2 h-4 w-4" />
                  Anexar Documento
                </Button>
              )}
              {errors.certidaoEstadoCivil && (
                <span className="text-red-500 text-xs text-center">
                  {errors.certidaoEstadoCivil}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </TabsContent>
  );
}
