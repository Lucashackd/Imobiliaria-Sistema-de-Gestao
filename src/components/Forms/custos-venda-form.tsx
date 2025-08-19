import { InputCustosTab } from "../Inputs/input-custos-tab";
import { AddCustomFieldButton } from "../Inputs/add-custom-field-button";
import { CustomFieldInput } from "../Inputs/custom-field-input";
import { TabsContent } from "../ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { useFormCadastro } from "../../contexts/form-cadastro-context";

export function CustosVendaForm() {
  const {
    formData,
    updateFormData,
    updatePagador,
    comprovantes,
    setComprovante,
    removeComprovante,
    camposCustomizados,
  } = useFormCadastro();

  const camposVenda = camposCustomizados.filter(
    (campo) => campo.categoria === "venda"
  );

  return (
    <TabsContent value="custos_venda" className="flex flex-col space-y-6">
      {/* Seção dos Custos */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Custos de Venda</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-6 sm:gap-5 lg:gap-6 xl:grid-cols-5 lg:grid-cols-3 sm:grid-cols-2">
            <InputCustosTab
              title="Comissão Imobiliária"
              comprovanteId="comissaoImobiliaria"
              value={formData.comissaoImobiliaria}
              onChange={(value) => updateFormData("comissaoImobiliaria", value)}
              disabled={false}
              disableDownload={false}
              currentFile={comprovantes.comissaoImobiliaria}
              onFileSelect={(file) =>
                setComprovante("comissaoImobiliaria", file)
              }
              onFileRemove={() => removeComprovante("comissaoImobiliaria")}
              pagador={formData.pagadores.comissaoImobiliaria}
              onPagadorChange={(pagador) =>
                updatePagador("comissaoImobiliaria", pagador)
              }
            />

            <InputCustosTab
              title="ITBI"
              comprovanteId="itbi"
              value={formData.itbi}
              onChange={(value) => updateFormData("itbi", value)}
              disabled={false}
              disableDownload={false}
              currentFile={comprovantes.itbi}
              onFileSelect={(file) => setComprovante("itbi", file)}
              onFileRemove={() => removeComprovante("itbi")}
              pagador={formData.pagadores.itbi}
              onPagadorChange={(pagador) => updatePagador("itbi", pagador)}
            />

            <InputCustosTab
              title="Taxa à Vista"
              comprovanteId="taxaVista"
              value={formData.taxaVista}
              onChange={(value) => updateFormData("taxaVista", value)}
              disabled={false}
              disableDownload={false}
              currentFile={comprovantes.taxaVista}
              onFileSelect={(file) => setComprovante("taxaVista", file)}
              onFileRemove={() => removeComprovante("taxaVista")}
              pagador={formData.pagadores.taxaVista}
              onPagadorChange={(pagador) => updatePagador("taxaVista", pagador)}
            />

            <InputCustosTab
              title="Taxa Caixa"
              comprovanteId="taxaCaixa"
              value={formData.taxaCaixa}
              onChange={(value) => updateFormData("taxaCaixa", value)}
              disabled={false}
              disableDownload={false}
              currentFile={comprovantes.taxaCaixa}
              onFileSelect={(file) => setComprovante("taxaCaixa", file)}
              onFileRemove={() => removeComprovante("taxaCaixa")}
              pagador={formData.pagadores.taxaCaixa}
              onPagadorChange={(pagador) => updatePagador("taxaCaixa", pagador)}
            />

            <InputCustosTab
              title="Registro de Imóveis"
              comprovanteId="registroImoveis"
              value={formData.registroImoveis}
              onChange={(value) => updateFormData("registroImoveis", value)}
              disabled={false}
              disableDownload={false}
              currentFile={comprovantes.registroImoveis}
              onFileSelect={(file) => setComprovante("registroImoveis", file)}
              onFileRemove={() => removeComprovante("registroImoveis")}
              pagador={formData.pagadores.registroImoveis}
              onPagadorChange={(pagador) =>
                updatePagador("registroImoveis", pagador)
              }
            />

            <InputCustosTab
              title="RCPM"
              comprovanteId="rcpm"
              value={formData.rcpm}
              onChange={(value) => updateFormData("rcpm", value)}
              disabled={false}
              disableDownload={false}
              currentFile={comprovantes.rcpm}
              onFileSelect={(file) => setComprovante("rcpm", file)}
              onFileRemove={() => removeComprovante("rcpm")}
              pagador={formData.pagadores.rcpm}
              onPagadorChange={(pagador) => updatePagador("rcpm", pagador)}
            />

            {/* Campos customizados de venda */}
            {camposVenda.map((campo) => (
              <CustomFieldInput
                key={campo.id}
                campo={campo}
                disabled={false}
                disableDownload={false}
                currentFile={comprovantes[campo.id]}
              />
            ))}

            {/* Botão para adicionar novo campo */}
            <AddCustomFieldButton categoria="venda" />
          </div>
        </CardContent>
      </Card>
    </TabsContent>
  );
}
