import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { TabsContent } from "../ui/tabs";
import { useFormCadastro } from "../../contexts/form-cadastro-context";
import { useAuth } from "../../contexts/auth-context";
import { formatCurrencyInput } from "../../lib/formatters";
import { LucroResultado } from "../Contents/lucro-resultado";

export function ValorVendaCalculator() {
  const { formData, updateFormData, calculateTotals, errors, hasFieldError } =
    useFormCadastro();
  const { user } = useAuth();

  // Verificar se é usuário financeiro
  const isFinanceiro = user?.role === "financeiro";

  // Se for usuário financeiro, mostrar mensagem de acesso negado
  if (isFinanceiro) {
    return (
      <TabsContent value="valor_venda" className="space-y-6">
        <div className="text-center p-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
            <svg
              className="w-8 h-8 text-red-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Acesso Restrito
          </h3>
          <p className="text-gray-600">
            Usuários com perfil "Financeiro" não têm acesso às informações de
            valor de venda.
          </p>
        </div>
      </TabsContent>
    );
  }

  // Calcular valores em tempo real
  const { custoTotal, lucroValor } = calculateTotals();

  // Handler para campo de valor de venda
  const handleValorVendaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;

    // Converter para centavos para manter precisão
    const unformatted = rawValue.replace(/\D/g, "");
    updateFormData("valorVenda", unformatted);
  };

  // Handler para focar no campo - limpa o valor atual
  const handleFocusValorVenda = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.value = "";
    updateFormData("valorVenda", "0");
  };

  // Função para formatar valores monetários
  const formatCurrency = (value: number): string => {
    if (isNaN(value)) return "R$ 0,00";
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  return (
    <TabsContent
      value="valor_venda"
      className="grid grid-cols-1 grid-rows-4 lg:grid-cols-2 lg:grid-rows-2 gap-2.5"
    >
      <div className="flex flex-col gap-0.5 flex-1 w-full row-start-1 lg:col-start-1 lg:col-span-2">
        <Label htmlFor="valor_venda">Valor de Venda (R$) *</Label>

        <Input
          type="text"
          placeholder="0,00"
          id="valor_venda"
          value={formatCurrencyInput(formData.valorVenda || "0")}
          onChange={handleValorVendaChange}
          onFocus={handleFocusValorVenda}
          inputMode="numeric"
          className={hasFieldError("valorVenda") ? "border-red-500" : ""}
        />
        {errors.valorVenda && (
          <span className="text-red-500 text-xs mt-1">{errors.valorVenda}</span>
        )}
      </div>

      <div className="row-start-2 lg:col-start-1 lg:row-start-2">
        <LucroResultado
          title="Custo Total"
          value={formatCurrency(custoTotal)}
        />
      </div>

      <div className="row-start-3 lg:col-start-2 lg:row-start-2">
        <LucroResultado
          title="Lucro em Valor"
          value={formatCurrency(lucroValor)}
        />
      </div>
    </TabsContent>
  );
}
