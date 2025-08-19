import { useState } from "react";
import { ClienteForm } from "../../components/Forms/cliente-form";
import { CustosProcessoForm } from "../../components/Forms/custos-processo-form";
// import { LucroCalculator } from "../../components/Calculations/lucro-calculator";  // Componente de lucro comentado para uso futuro
import { ValorVendaCalculator } from "../../components/Calculations/valor-venda-calculator";
import { Button } from "../../components/ui/button";
import { Alert } from "../../components/ui/alert";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { ArrowRight, Save } from "lucide-react";
import { CustosVendaForm } from "../../components/Forms/custos-venda-form";
import { useFormCadastro } from "../../contexts/form-cadastro-context";
import { useClientes } from "../../contexts/cliente-context";
import { useAuth } from "../../contexts/auth-context";
import {
  unformatCPF,
  unformatPhone,
  validateCPF,
  validatePhone,
} from "../../lib/formatters";
import { comprovantesService } from "../../services/firebase-comprovantes";

function CadastroClienteContent() {
  const [tab, setTab] = useState("dados_cliente");
  const [isLoading, setIsLoading] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [alert, setAlert] = useState<{
    type: "success" | "error";
    message: string;
    isVisible: boolean;
  }>({
    type: "success",
    message: "",
    isVisible: false,
  });

  const {
    formData,
    resetForm,
    calculateTotals,
    comprovantes,
    validateTab,
    camposCustomizados,
  } = useFormCadastro();
  const { adicionarCliente, editarClienteComprovantes } = useClientes();
  const { user } = useAuth();

  const isFinanceiro = user?.role === "financeiro";

  const showAlert = (type: "success" | "error", message: string) => {
    setAlert({ type, message, isVisible: true });
  };

  const hideAlert = () => {
    setAlert((prev) => ({ ...prev, isVisible: false }));
  };

  const tabs = [
    "dados_cliente",
    "custos_processo",
    "custos_venda",
    ...(isFinanceiro ? [] : ["valor_venda"]), // Substituindo lucro_cliente por valor_venda
  ];

  const handleTabChange = (newTab: string) => {
    // Se está tentando voltar para uma aba anterior, permitir sem validação
    const currentIndex = tabs.indexOf(tab);
    const newIndex = tabs.indexOf(newTab);

    if (newIndex <= currentIndex) {
      setTab(newTab);
      setSaveError(null);
      return;
    }

    // Se está tentando avançar, validar aba atual
    const isValid = validateTab(tab);
    if (!isValid) {
      setSaveError("Corrija os erros antes de prosseguir para a próxima etapa");
      return;
    }

    setSaveError(null);
    setTab(newTab);
  };

  const nextTab = () => {
    const currentIndex = tabs.indexOf(tab);
    if (currentIndex < tabs.length - 1) {
      handleTabChange(tabs[currentIndex + 1]);
    }
  };

  const validateForm = (): string | null => {
    // Validar dados obrigatórios
    if (!formData.nome.trim()) return "Nome do cliente é obrigatório";
    if (!formData.cpf.trim()) return "CPF é obrigatório";
    if (!formData.telefone.trim()) return "Telefone é obrigatório";
    if (!formData.construtora.trim())
      return "Nome da construtora é obrigatório";

    // Validar que o valor de venda está preenchido (apenas para usuários não-financeiros)
    if (!isFinanceiro) {
      const hasValorVenda = formData.valorVenda?.trim();
      if (!hasValorVenda) return "Valor de venda é obrigatório";

      // Validar valor de venda
      const valorVenda = parseFloat(formData.valorVenda);
      if (isNaN(valorVenda) || valorVenda <= 0) {
        return "Valor de venda deve ser maior que zero";
      }
    }

    // Código de validação de lucro comentado para uso futuro
    // // Validar que pelo menos um dos campos de lucro está preenchido (apenas para usuários não-financeiros)
    // if (!isFinanceiro) {
    //   const hasLucroPercentual = formData.lucroPercentualDesejado.trim();
    //   const hasLucroValor = formData.lucroValorDesejado.trim();
    //   if (!hasLucroPercentual && !hasLucroValor)
    //     return "Informe o lucro desejado (percentual ou valor)";

    //   // Validar percentual de lucro (apenas se preenchido)
    //   if (hasLucroPercentual) {
    //     const lucroPercentualCentavos = parseFloat(
    //       formData.lucroPercentualDesejado
    //     );
    //     const lucroPercentualDecimal = lucroPercentualCentavos / 100; // Converter centavos para decimal
    //     if (isNaN(lucroPercentualDecimal) || lucroPercentualDecimal <= 0) {
    //       return "Percentual de lucro deve ser maior que zero";
    //     }
    //   }

    //   // Validar valor de lucro (apenas se preenchido)
    //   if (hasLucroValor) {
    //     const lucroValor = parseFloat(formData.lucroValorDesejado);
    //     if (isNaN(lucroValor) || lucroValor <= 0) {
    //       return "Valor de lucro deve ser maior que zero";
    //     }
    //   }
    // }

    // Validar CPF usando a função de validação
    if (!validateCPF(formData.cpf)) {
      return "CPF inválido";
    }

    // Validar telefone usando a função de validação
    if (!validatePhone(formData.telefone)) return "Telefone inválido";

    return null;
  };

  const saveClient = async () => {
    setSaveError(null);

    // Validar aba atual antes de salvar
    const isValid = validateTab(tab);
    if (!isValid) {
      setSaveError("Corrija os erros antes de cadastrar o cliente");
      return;
    }

    // Validar formulário completo
    const validationError = validateForm();
    if (validationError) {
      setSaveError(validationError);
      return;
    }

    if (!user) {
      setSaveError("Usuário não autenticado");
      return;
    }

    setIsLoading(true);

    try {
      // Calcular totais
      const { custoTotal, lucroValor } = calculateTotals();

      // Montar dados do cliente para o Firebase
      const clienteData = {
        // Dados pessoais
        nome: formData.nome.trim(),
        cpf: unformatCPF(formData.cpf), // Remove formatação mas mantém como string
        telefone: unformatPhone(formData.telefone), // Remove formatação do telefone
        construtora: formData.construtora.trim(),

        // Dados de controle (serão preenchidos automaticamente pelo service)
        createdBy: user.id,
        updatedBy: user.id,

        // Custos do processo (converter centavos para decimal)
        agua: parseFloat(formData.agua) / 100 || 0,
        cartaoCredito: parseFloat(formData.cartaoCredito) / 100 || 0,
        chequeEspecial: parseFloat(formData.chequeEspecial) / 100 || 0,
        condominio: parseFloat(formData.condominio) / 100 || 0,
        iptu: parseFloat(formData.iptu) / 100 || 0,
        matricula: parseFloat(formData.matricula) / 100 || 0,
        prestacaoHabitacional:
          parseFloat(formData.prestacaoHabitacional) / 100 || 0,
        procuracao: parseFloat(formData.procuracao) / 100 || 0,
        saldoDevedorCaixa: parseFloat(formData.saldoDevedorCaixa) / 100 || 0,
        saldoDevedorConstrutora:
          parseFloat(formData.saldoDevedorConstrutora) / 100 || 0,

        // Custos da venda (converter centavos para decimal)
        comissaoImobiliaria:
          parseFloat(formData.comissaoImobiliaria) / 100 || 0,
        itbi: parseFloat(formData.itbi) / 100 || 0,
        taxaVista: parseFloat(formData.taxaVista) / 100 || 0,
        taxaCaixa: parseFloat(formData.taxaCaixa) / 100 || 0,
        registroImoveis: parseFloat(formData.registroImoveis) / 100 || 0,
        rcpm: parseFloat(formData.rcpm) / 100 || 0,

        // Converter pagadores de string para o tipo correto
        pagadores: Object.fromEntries(
          Object.entries(formData.pagadores || {}).map(([key, value]) => [
            key,
            value &&
            ["imobiliaria", "construtora", "corretor", "cliente"].includes(
              value
            )
              ? (value as
                  | "imobiliaria"
                  | "construtora"
                  | "corretor"
                  | "cliente")
              : undefined,
          ])
        ),

        // Totais calculados
        custoTotal,
        valorVenda: parseFloat(formData.valorVenda) / 100 || 0, // Converter centavos para decimal
        lucroValor, // Valor Final substituído por Lucro em Valor
        // lucroPercentualDesejado:  // Campos de lucro comentados para uso futuro
        //   parseFloat(formData.lucroPercentualDesejado) / 100 || 0, // Converter centavos percentuais para decimal
        // lucroValorDesejado: parseFloat(formData.lucroValorDesejado) / 100 || 0,
        // precoVenda,

        // Incluir campos customizados (convertendo valores de string para number)
        camposCustomizados:
          camposCustomizados?.map((campo) => ({
            id: campo.id,
            nome: campo.nome,
            valor: parseFloat(campo.valor) / 100 || 0, // Converter centavos para decimal
            pagador: campo.pagador as
              | "imobiliaria"
              | "construtora"
              | "corretor"
              | "cliente"
              | "",
            categoria: campo.categoria,
          })) || [],

        // Inicializar comprovantes vazio
        comprovantes: {},
      };

      // Salvar cliente primeiro
      const novoCliente = await adicionarCliente(clienteData);

      if (novoCliente?.id) {
        // Upload dos comprovantes após salvar o cliente
        const comprovantesUrls: Record<string, string> = {};

        for (const [campo, file] of Object.entries(comprovantes)) {
          if (file) {
            try {
              const url = await comprovantesService.uploadComprovante(
                novoCliente.id,
                campo,
                file
              );
              comprovantesUrls[campo] = url;
            } catch (error) {
              console.warn(`⚠️ Erro ao enviar comprovante ${campo}:`, error);
              // Continuar mesmo se um comprovante falhar
            }
          }
        }

        // Atualizar cliente com URLs dos comprovantes se houver algum
        if (Object.keys(comprovantesUrls).length > 0) {
          await editarClienteComprovantes(novoCliente.id, comprovantesUrls);
        }

        // Limpar formulário após sucesso
        resetForm();
        setTab("dados_cliente"); // Voltar para primeira aba
        showAlert("success", "Cliente cadastrado com sucesso!");
      } else {
        setSaveError("Erro ao salvar cliente. Tente novamente.");
      }
    } catch (error) {
      console.error("❌ Erro ao cadastrar cliente:", error);
      let errorMessage = "Erro inesperado ao salvar cliente";

      if (error instanceof Error) {
        errorMessage = error.message;

        // Tratamento específico para erro de CPF duplicado
        if (
          error.message.includes("CPF já está cadastrado") ||
          error.message.includes("CPF já cadastrado")
        ) {
          errorMessage =
            "Este CPF já está cadastrado no sistema. Verifique se o cliente não existe ou use um CPF diferente.";
        }
      }

      setSaveError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Cadastro de Cliente</CardTitle>

        <CardDescription>
          Adicione as informações e anexos necessários para cadastrar o cliente.
        </CardDescription>
      </CardHeader>

      <CardContent className="relative">
        {/* Loading overlay durante cadastro */}
        {isLoading && (
          <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-10 rounded-lg">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600 mx-auto mb-4"></div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">
                Cadastrando cliente
              </h3>
              <p className="text-gray-500">
                Salvando informações e fazendo upload dos comprovantes...
              </p>
            </div>
          </div>
        )}

        <Tabs
          value={tab}
          onValueChange={handleTabChange}
          className="text-black mb-3 gap-4"
        >
          <TabsList className="h-auto grid w-full grid-cols-1 gap-2 sm:gap-1 sm:grid-cols-4">
            <TabsTrigger
              className="data-[state=active]:bg-amber-200"
              value="dados_cliente"
            >
              Dados do Cliente
            </TabsTrigger>

            <TabsTrigger
              className="data-[state=active]:bg-amber-200"
              value="custos_processo"
            >
              Custos do Processo
            </TabsTrigger>

            <TabsTrigger
              className="data-[state=active]:bg-amber-200"
              value="custos_venda"
            >
              Custos da Venda
            </TabsTrigger>

            {!isFinanceiro && (
              <TabsTrigger
                className="px-6 py-2 text-sm font-medium rounded-lg transition-colors"
                value="valor_venda"
              >
                Valor de Venda
              </TabsTrigger>
            )}
          </TabsList>

          <ClienteForm />

          <CustosProcessoForm />

          <CustosVendaForm />

          <ValorVendaCalculator />
        </Tabs>
      </CardContent>

      <CardFooter className="flex flex-col gap-4">
        {/* Mostrar erro se houver */}
        {saveError && (
          <div className="w-full p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-red-700 text-sm font-medium">{saveError}</p>
          </div>
        )}

        {/* Botões */}
        <div className="flex justify-end w-full">
          {tab === "valor_venda" || (tab === "custos_venda" && isFinanceiro) ? (
            <Button
              onClick={saveClient}
              disabled={isLoading}
              className="w-full lg:w-2/5 xl:w-1/5 bg-amber-800 hover:bg-amber-900 text-white text-md"
            >
              Cadastrar
              <Save />
            </Button>
          ) : (
            <Button
              onClick={nextTab}
              className="w-full lg:w-2/5 xl:w-1/5 text-md"
            >
              Próxima etapa
              <ArrowRight />
            </Button>
          )}
        </div>
      </CardFooter>

      {/* Alert */}
      <Alert
        type={alert.type}
        message={alert.message}
        isVisible={alert.isVisible}
        onClose={hideAlert}
      />
    </Card>
  );
}

export function CadastroClienteTab() {
  return (
    <TabsContent value="cadastro-cliente">
      <CadastroClienteContent />
    </TabsContent>
  );
}
