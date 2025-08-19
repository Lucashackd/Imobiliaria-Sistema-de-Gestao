import { InputCustosTab } from "../Inputs/input-custos-tab";
import { AddCustomFieldButton } from "../Inputs/add-custom-field-button";
import { CustomFieldInput } from "../Inputs/custom-field-input";
import { TabsContent } from "../ui/tabs";
import { useFormCadastro } from "../../contexts/form-cadastro-context";
import { useAuth } from "../../contexts/auth-context";

export function CustosProcessoForm() {
  const {
    formData,
    updateFormData,
    updatePagador,
    comprovantes,
    setComprovante,
    removeComprovante,
    camposCustomizados,
  } = useFormCadastro();
  const { user } = useAuth();

  const isFinanceiro = user?.role === "financeiro";
  const camposProcesso = camposCustomizados.filter(
    (campo) => campo.categoria === "processo"
  );

  return (
    <TabsContent value="custos_processo" className="flex flex-col">
      <div className="grid grid-cols-1 gap-6 sm:gap-5 lg:gap-6 xl:grid-cols-5 lg:grid-cols-3 sm:grid-cols-2">
        <InputCustosTab
          title="Água"
          comprovanteId="agua"
          value={formData.agua}
          onChange={(value) => updateFormData("agua", value)}
          currentFile={comprovantes.agua}
          onFileSelect={(file) => setComprovante("agua", file)}
          onFileRemove={() => removeComprovante("agua")}
          pagador={formData.pagadores.agua}
          onPagadorChange={(pagador) => updatePagador("agua", pagador)}
        />

        <InputCustosTab
          title="Cartão de Crédito"
          comprovanteId="cartaoCredito"
          value={formData.cartaoCredito}
          onChange={(value) => updateFormData("cartaoCredito", value)}
          currentFile={comprovantes.cartaoCredito}
          onFileSelect={(file) => setComprovante("cartaoCredito", file)}
          onFileRemove={() => removeComprovante("cartaoCredito")}
          pagador={formData.pagadores.cartaoCredito}
          onPagadorChange={(pagador) => updatePagador("cartaoCredito", pagador)}
        />

        <InputCustosTab
          title="Cheque Especial"
          comprovanteId="chequeEspecial"
          value={formData.chequeEspecial}
          onChange={(value) => updateFormData("chequeEspecial", value)}
          currentFile={comprovantes.chequeEspecial}
          onFileSelect={(file) => setComprovante("chequeEspecial", file)}
          onFileRemove={() => removeComprovante("chequeEspecial")}
          pagador={formData.pagadores.chequeEspecial}
          onPagadorChange={(pagador) =>
            updatePagador("chequeEspecial", pagador)
          }
        />

        <InputCustosTab
          title="Condomínio"
          comprovanteId="condominio"
          value={formData.condominio}
          onChange={(value) => updateFormData("condominio", value)}
          currentFile={comprovantes.condominio}
          onFileSelect={(file) => setComprovante("condominio", file)}
          onFileRemove={() => removeComprovante("condominio")}
          pagador={formData.pagadores.condominio}
          onPagadorChange={(pagador) => updatePagador("condominio", pagador)}
        />

        <InputCustosTab
          title="IPTU"
          comprovanteId="iptu"
          value={formData.iptu}
          onChange={(value) => updateFormData("iptu", value)}
          currentFile={comprovantes.iptu}
          onFileSelect={(file) => setComprovante("iptu", file)}
          onFileRemove={() => removeComprovante("iptu")}
          pagador={formData.pagadores.iptu}
          onPagadorChange={(pagador) => updatePagador("iptu", pagador)}
        />

        <InputCustosTab
          title="Matrícula"
          comprovanteId="matricula"
          value={formData.matricula}
          onChange={(value) => updateFormData("matricula", value)}
          currentFile={comprovantes.matricula}
          onFileSelect={(file) => setComprovante("matricula", file)}
          onFileRemove={() => removeComprovante("matricula")}
          pagador={formData.pagadores.matricula}
          onPagadorChange={(pagador) => updatePagador("matricula", pagador)}
        />

        <InputCustosTab
          title="Prestação Habitacional"
          comprovanteId="prestacaoHabitacional"
          value={formData.prestacaoHabitacional}
          onChange={(value) => updateFormData("prestacaoHabitacional", value)}
          currentFile={comprovantes.prestacaoHabitacional}
          onFileSelect={(file) => setComprovante("prestacaoHabitacional", file)}
          onFileRemove={() => removeComprovante("prestacaoHabitacional")}
          pagador={formData.pagadores.prestacaoHabitacional}
          onPagadorChange={(pagador) =>
            updatePagador("prestacaoHabitacional", pagador)
          }
        />

        <InputCustosTab
          title="Procuração"
          comprovanteId="procuracao"
          value={formData.procuracao}
          onChange={(value) => updateFormData("procuracao", value)}
          currentFile={comprovantes.procuracao}
          onFileSelect={(file) => setComprovante("procuracao", file)}
          onFileRemove={() => removeComprovante("procuracao")}
          pagador={formData.pagadores.procuracao}
          onPagadorChange={(pagador) => updatePagador("procuracao", pagador)}
        />

        <InputCustosTab
          title="Saldo Devedor Caixa"
          comprovanteId="saldoDevedorCaixa"
          value={formData.saldoDevedorCaixa}
          onChange={(value) => updateFormData("saldoDevedorCaixa", value)}
          disabled={isFinanceiro}
          disableDownload={isFinanceiro}
          currentFile={comprovantes.saldoDevedorCaixa}
          onFileSelect={(file) => setComprovante("saldoDevedorCaixa", file)}
          onFileRemove={() => removeComprovante("saldoDevedorCaixa")}
          pagador={formData.pagadores.saldoDevedorCaixa}
          onPagadorChange={(pagador) =>
            updatePagador("saldoDevedorCaixa", pagador)
          }
        />

        <InputCustosTab
          title="Saldo Devedor Construtora"
          comprovanteId="saldoDevedorConstrutora"
          value={formData.saldoDevedorConstrutora}
          onChange={(value) => updateFormData("saldoDevedorConstrutora", value)}
          disabled={isFinanceiro}
          disableDownload={isFinanceiro}
          currentFile={comprovantes.saldoDevedorConstrutora}
          onFileSelect={(file) =>
            setComprovante("saldoDevedorConstrutora", file)
          }
          onFileRemove={() => removeComprovante("saldoDevedorConstrutora")}
          pagador={formData.pagadores.saldoDevedorConstrutora}
          onPagadorChange={(pagador) =>
            updatePagador("saldoDevedorConstrutora", pagador)
          }
        />

        {/* Campos customizados de processo */}
        {camposProcesso.map((campo) => (
          <CustomFieldInput
            key={campo.id}
            campo={campo}
            currentFile={comprovantes[campo.id]}
          />
        ))}

        {/* Botão para adicionar novo campo */}
        <AddCustomFieldButton categoria="processo" />
      </div>
    </TabsContent>
  );
}
