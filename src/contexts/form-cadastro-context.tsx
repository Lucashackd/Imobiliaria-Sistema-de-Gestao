/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import { validateCPF, validatePhone } from "../lib/formatters";
import { useAuth } from "./auth-context";

export interface CampoCustomizado {
  id: string;
  nome: string;
  valor: string;
  pagador: string;
  categoria: "processo" | "venda";
}

export interface FormCadastroData {
  // Dados do cliente
  nome: string;
  cpf: string;
  telefone: string;
  construtora: string;

  // Custos do processo
  agua: string;
  cartaoCredito: string;
  chequeEspecial: string;
  condominio: string;
  iptu: string;
  matricula: string;
  prestacaoHabitacional: string;
  procuracao: string;
  saldoDevedorCaixa: string;
  saldoDevedorConstrutora: string;

  // Custos da venda
  comissaoImobiliaria: string;
  itbi: string;
  taxaVista: string;
  taxaCaixa: string;
  registroImoveis: string;
  rcpm: string;

  // Pagadores individuais para cada custo (incluindo campos customizados)
  pagadores: {
    agua: string;
    cartaoCredito: string;
    chequeEspecial: string;
    condominio: string;
    iptu: string;
    matricula: string;
    prestacaoHabitacional: string;
    procuracao: string;
    saldoDevedorCaixa: string;
    saldoDevedorConstrutora: string;
    comissaoImobiliaria: string;
    itbi: string;
    taxaVista: string;
    taxaCaixa: string;
    registroImoveis: string;
    rcpm: string;
    // Pagadores para campos customizados serão adicionados dinamicamente
    [key: string]: string;
  };

  // Lucro (comentado para uso futuro)
  // lucroPercentualDesejado: string;
  // lucroValorDesejado: string;

  // Novos campos de venda
  valorVenda: string;
}

export interface ValidationErrors {
  [key: string]: string;
}

interface FormCadastroContextType {
  formData: FormCadastroData;
  updateFormData: (field: keyof FormCadastroData, value: string) => void;
  updatePagador: (campo: string, pagador: string) => void;
  resetForm: () => void;
  calculateTotals: () => {
    custoTotal: number;
    lucroValor: number; // Valor Final substituído por Lucro em Valor
    // lucroPercentual: number;  // Campos de lucro comentados para uso futuro
    // precoVenda: number;
  };
  comprovantes: Record<string, File | null>;
  setComprovante: (campo: string, file: File | null) => void;
  removeComprovante: (campo: string) => void;
  // Validação
  errors: ValidationErrors;
  validateTab: (tabName: string) => boolean;
  validateField: (field: keyof FormCadastroData) => string | null;
  clearFieldError: (field: keyof FormCadastroData) => void;
  hasFieldError: (field: keyof FormCadastroData) => boolean;
  // Campos customizados
  camposCustomizados: CampoCustomizado[];
  adicionarCampoCustomizado: (
    nome: string,
    categoria: "processo" | "venda"
  ) => void;
  removerCampoCustomizado: (id: string) => void;
  atualizarCampoCustomizado: (
    id: string,
    campo: Partial<CampoCustomizado>
  ) => void;
}

const initialFormData: FormCadastroData = {
  nome: "",
  cpf: "",
  telefone: "",
  construtora: "",
  agua: "",
  cartaoCredito: "",
  chequeEspecial: "",
  condominio: "",
  iptu: "",
  matricula: "",
  prestacaoHabitacional: "",
  procuracao: "",
  saldoDevedorCaixa: "",
  saldoDevedorConstrutora: "",
  comissaoImobiliaria: "",
  itbi: "",
  taxaVista: "",
  taxaCaixa: "",
  registroImoveis: "",
  rcpm: "",
  pagadores: {
    agua: "",
    cartaoCredito: "",
    chequeEspecial: "",
    condominio: "",
    iptu: "",
    matricula: "",
    prestacaoHabitacional: "",
    procuracao: "",
    saldoDevedorCaixa: "",
    saldoDevedorConstrutora: "",
    comissaoImobiliaria: "",
    itbi: "",
    taxaVista: "",
    taxaCaixa: "",
    registroImoveis: "",
    rcpm: "",
  },
  // lucroPercentualDesejado: "",  // Campos de lucro comentados para uso futuro
  // lucroValorDesejado: "",
  valorVenda: "",
};

const FormCadastroContext = createContext<FormCadastroContextType | undefined>(
  undefined
);

export function FormCadastroProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [formData, setFormData] = useState<FormCadastroData>(initialFormData);
  const [comprovantes, setComprovantesState] = useState<
    Record<string, File | null>
  >({});
  const [camposCustomizados, setCamposCustomizados] = useState<
    CampoCustomizado[]
  >([]);

  const isFinanceiro = user?.role === "financeiro";

  // Lista de campos restritos para usuários financeiros
  const restrictedFields = [
    "saldoDevedorCaixa",
    "saldoDevedorConstrutora",
    // "lucroPercentualDesejado",  // Campos de lucro comentados para uso futuro
    // "lucroValorDesejado",
    // "precoVenda",
    "valorVenda",
    "lucroValor", // Valor Final substituído por Lucro em Valor
  ];

  // Campos de documentos obrigatórios
  const requiredDocuments = [
    "procuracao_vendedor",
    "cessaoDireitos",
    "rgCpfCnh",
    "certidaoEstadoCivil",
  ];
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isInitialized, setIsInitialized] = useState(false);
  // const [previousCustoTotal, setPreviousCustoTotal] = useState(0);  // Comentado pois não há mais campos de lucro automáticos

  // Marcar como inicializado após a primeira renderização
  useEffect(() => {
    setIsInitialized(true);
  }, []);

  // Zerar campos quando custo total mudar (comentado pois não há mais campos de lucro automáticos)
  useEffect(() => {
    // if (isInitialized) {
    //   const currentCustoTotal = calculateCustoTotal(
    //     formData,
    //     camposCustomizados
    //   );
    //   // Se o custo total mudou e já havia valores de lucro preenchidos
    //   if (
    //     currentCustoTotal !== previousCustoTotal &&
    //     (formData.lucroPercentualDesejado || formData.lucroValorDesejado)
    //   ) {
    //     setFormData((prev) => ({
    //       ...prev,
    //       lucroPercentualDesejado: "",
    //       lucroValorDesejado: "",
    //     }));
    //   }
    //   setPreviousCustoTotal(currentCustoTotal);
    // }
  }, [
    isInitialized,
    formData.agua,
    formData.cartaoCredito,
    formData.chequeEspecial,
    formData.condominio,
    formData.iptu,
    formData.matricula,
    formData.prestacaoHabitacional,
    formData.procuracao,
    formData.saldoDevedorCaixa,
    formData.saldoDevedorConstrutora,
    formData.comissaoImobiliaria,
    formData.itbi,
    formData.taxaVista,
    formData.taxaCaixa,
    formData.registroImoveis,
    formData.rcpm,
    camposCustomizados,
  ]);

  const setComprovante = (campo: string, file: File | null) => {
    setComprovantesState((prev) => ({
      ...prev,
      [campo]: file,
    }));
    // Limpar erro de comprovante se arquivo foi anexado
    if (file) {
      clearFieldError(`${campo}_comprovante` as keyof FormCadastroData);
    }
  };

  const removeComprovante = (campo: string) => {
    setComprovantesState((prev) => {
      const newState = { ...prev };
      delete newState[campo];
      return newState;
    });
  };

  // Função auxiliar para calcular custo total (excluindo valores pagos pelo cliente)
  const calculateCustoTotal = (
    data: FormCadastroData,
    customFields: CampoCustomizado[] = []
  ) => {
    const custosFixos = [
      "agua",
      "cartaoCredito",
      "chequeEspecial",
      "condominio",
      "iptu",
      "matricula",
      "prestacaoHabitacional",
      "procuracao",
      "saldoDevedorCaixa",
      "saldoDevedorConstrutora",
      "comissaoImobiliaria",
      "itbi",
      "taxaVista",
      "taxaCaixa",
      "registroImoveis",
      "rcpm",
    ] as const;

    // Calcular custos dos campos fixos (excluindo pagos pelo cliente)
    const totalCustosFixos = custosFixos.reduce((total, campo) => {
      const fieldValue = data[campo];
      const valor =
        typeof fieldValue === "string" ? parseFloat(fieldValue) / 100 || 0 : 0;

      // Verificar se o pagador é "cliente" - se for, não incluir no custo total
      const pagador = data.pagadores?.[campo];
      if (pagador === "cliente") {
        return total; // Não somar valores pagos pelo cliente
      }

      return total + valor;
    }, 0);

    // Calcular custos dos campos customizados (excluindo pagos pelo cliente)
    const totalCustosCustomizados = customFields.reduce((total, campo) => {
      const valor = parseFloat(campo.valor) / 100 || 0;

      // Verificar se o pagador é "cliente" - se for, não incluir no custo total
      const pagador = data.pagadores?.[campo.id];
      if (pagador === "cliente") {
        return total; // Não somar valores pagos pelo cliente
      }

      return total + valor;
    }, 0);

    return totalCustosFixos + totalCustosCustomizados;
  };

  const updateFormData = (field: keyof FormCadastroData, value: string) => {
    setFormData((prev) => {
      const newData = { ...prev, [field]: value };

      // Bloquear alteração de campos restritos para usuário financeiro
      if (isFinanceiro && restrictedFields.includes(field)) {
        return prev;
      }

      // Lógica de conversão automática entre campos de lucro (comentada para uso futuro)
      // if (field === "lucroValorDesejado") {
      //   if (!value || value === "0") {
      //     // Se apagou o valor, limpar o percentual
      //     newData.lucroPercentualDesejado = "";
      //   } else {
      //     // Se o usuário digitou no campo valor, calcular o percentual equivalente
      //     const custoTotal = calculateCustoTotal(prev, camposCustomizados);
      //     if (custoTotal > 0) {
      //       const lucroValor = parseFloat(value) / 100 || 0;
      //       const percentual = (lucroValor / custoTotal) * 100;
      //       newData.lucroPercentualDesejado = Math.round(
      //         percentual * 100
      //       ).toString(); // Converter para centavos
      //     }
      //   }
      // } else if (field === "lucroPercentualDesejado") {
      //   if (!value || value === "0") {
      //     // Se apagou o percentual, limpar o valor
      //     newData.lucroValorDesejado = "";
      //   } else {
      //     // Se o usuário digitou no campo percentual, calcular o valor equivalente
      //     const custoTotal = calculateCustoTotal(prev, camposCustomizados);
      //     if (custoTotal > 0) {
      //       const percentual = parseFloat(value) / 100 || 0;
      //       const lucroValor = custoTotal * (percentual / 100);
      //       newData.lucroValorDesejado = Math.round(
      //         lucroValor * 100
      //       ).toString(); // Converter para centavos
      //     }
      //   }
      // }

      return newData;
    });

    // Limpar erro do campo quando usuário começar a digitar
    clearFieldError(field);
  };

  const updatePagador = (campo: string, pagador: string) => {
    setFormData((prev) => ({
      ...prev,
      pagadores: {
        ...prev.pagadores,
        [campo]: pagador,
      },
    }));

    // Limpar erro do pagador quando for atualizado
    const errorKey = `${campo}_pagador`;
    if (errors[errorKey]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[errorKey];
        return newErrors;
      });
    }
  };

  const clearFieldError = (field: keyof FormCadastroData | string) => {
    setErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors[field];
      return newErrors;
    });
  };

  const validateField = (field: keyof FormCadastroData): string | null => {
    const value = formData[field];

    // Verificar se o valor é um objeto (pagadores) ou string
    if (typeof value === "object") {
      return null; // Pular validação para objetos como pagadores
    }

    const stringValue = value as string;

    switch (field) {
      case "nome":
        if (!stringValue.trim()) return "Nome é obrigatório";
        break;
      case "cpf":
        if (!stringValue.trim()) return "CPF é obrigatório";
        if (!validateCPF(stringValue)) return "CPF inválido";
        break;
      case "telefone":
        if (!stringValue.trim()) return "Telefone é obrigatório";
        if (!validatePhone(stringValue)) return "Telefone inválido";
        break;
      case "construtora":
        if (!stringValue.trim()) return "Nome da construtora é obrigatório";
        break;
      // Validações dos campos de lucro comentadas para uso futuro
      // case "lucroPercentualDesejado":
      //   if (!stringValue.trim() && !formData.lucroValorDesejado.trim()) {
      //     return "Informe o lucro desejado (percentual ou valor)";
      //   }
      //   if (stringValue.trim()) {
      //     const percentual = parseFloat(stringValue) / 100;
      //     if (isNaN(percentual) || percentual <= 0) {
      //       return "Percentual deve ser maior que zero";
      //     }
      //   }
      //   break;
      // case "lucroValorDesejado":
      //   if (!stringValue.trim() && !formData.lucroPercentualDesejado.trim()) {
      //     return "Informe o lucro desejado (percentual ou valor)";
      //   }
      //   if (stringValue.trim()) {
      //     const valor = parseFloat(stringValue) / 100;
      //     if (isNaN(valor) || valor <= 0) {
      //       return "Valor deve ser maior que zero";
      //     }
      //   }
      //   break;
      case "valorVenda": {
        if (!stringValue.trim()) {
          return "Valor de venda é obrigatório";
        }
        const valorVenda = parseFloat(stringValue) / 100;
        if (isNaN(valorVenda) || valorVenda <= 0) {
          return "Valor de venda deve ser maior que zero";
        }
        break;
      }
    }
    return null;
  };

  // Validar se comprovante é obrigatório quando há valor
  const validateComprovante = (campo: string): string | null => {
    // Verificar se é um campo customizado
    const campoCustomizado = camposCustomizados.find((c) => c.id === campo);

    let hasValue = false;

    if (campoCustomizado) {
      // Para campos customizados, verificar o valor do campo
      hasValue = !!(
        campoCustomizado.valor &&
        parseFloat(campoCustomizado.valor.toString()) > 0
      );
    } else {
      // Para campos fixos, verificar no formData
      const value = formData[campo as keyof FormCadastroData];
      hasValue = !!(
        typeof value === "string" &&
        value &&
        parseFloat(value) > 0
      );
    }

    const hasComprovante = comprovantes[campo];

    // Campos que não exigem comprovantes
    const camposNaoObrigatorios = [
      "agua",
      "cartaoCredito",
      "chequeEspecial",
      "contaCaixa",
    ];

    // Se o campo está na lista de não obrigatórios, não validar comprovante
    if (camposNaoObrigatorios.includes(campo)) {
      return null;
    }

    // Para outros campos, só é obrigatório quando há valor
    if (hasValue && !hasComprovante) {
      return "Comprovante é obrigatório quando há valor informado";
    }

    return null;
  };

  const validateTab = (tabName: string): boolean => {
    const newErrors: ValidationErrors = {};

    switch (tabName) {
      case "dados_cliente": {
        ["nome", "cpf", "telefone", "construtora"].forEach((field) => {
          const error = validateField(field as keyof FormCadastroData);
          if (error) newErrors[field] = error;
        });

        // Validar documentos obrigatórios
        requiredDocuments.forEach((doc) => {
          if (!comprovantes[doc]) {
            newErrors[doc] = "Este documento é obrigatório";
          }
        });
        break;
      }

      case "custos_processo": {
        const custosProcesso = [
          "agua",
          "cartaoCredito",
          "chequeEspecial",
          "condominio",
          "iptu",
          "matricula",
          "prestacaoHabitacional",
          "procuracao",
          "saldoDevedorCaixa",
          "saldoDevedorConstrutora",
        ];

        custosProcesso.forEach((campo) => {
          const comprovanteError = validateComprovante(campo);
          if (comprovanteError) {
            newErrors[`${campo}_comprovante`] = comprovanteError;
          }

          // Validar pagador obrigatório quando há valor no campo
          const value = formData[campo as keyof FormCadastroData];
          const hasValue =
            typeof value === "string" && value && parseFloat(value) > 0;
          const pagador =
            formData.pagadores[campo as keyof typeof formData.pagadores];

          if (hasValue && (!pagador || pagador.trim() === "")) {
            newErrors[`${campo}_pagador`] =
              "Pagador é obrigatório quando há valor no campo";
          }
        });

        // Validar campos customizados de processo
        camposCustomizados
          .filter((campo) => campo.categoria === "processo")
          .forEach((campo) => {
            const comprovanteError = validateComprovante(campo.id);
            if (comprovanteError) {
              newErrors[`${campo.id}_comprovante`] = comprovanteError;
            }

            // Validar pagador obrigatório quando há valor no campo
            const hasValue = campo.valor && parseFloat(campo.valor) > 0;
            if (hasValue && (!campo.pagador || campo.pagador.trim() === "")) {
              newErrors[`${campo.id}_pagador`] =
                "Pagador é obrigatório quando há valor no campo";
            }
          });
        break;
      }

      case "custos_venda": {
        const custosVenda = [
          "comissaoImobiliaria",
          "itbi",
          "taxaVista",
          "taxaCaixa",
          "registroImoveis",
          "rcpm",
        ];

        custosVenda.forEach((campo) => {
          const comprovanteError = validateComprovante(campo);
          if (comprovanteError) {
            newErrors[`${campo}_comprovante`] = comprovanteError;
          }

          // Validar pagador obrigatório quando há valor no campo
          const value = formData[campo as keyof FormCadastroData];
          const hasValue =
            typeof value === "string" && value && parseFloat(value) > 0;
          const pagador =
            formData.pagadores[campo as keyof typeof formData.pagadores];

          if (hasValue && (!pagador || pagador.trim() === "")) {
            newErrors[`${campo}_pagador`] =
              "Pagador é obrigatório quando há valor no campo";
          }
        });

        // Validar campos customizados de venda
        camposCustomizados
          .filter((campo) => campo.categoria === "venda")
          .forEach((campo) => {
            const comprovanteError = validateComprovante(campo.id);
            if (comprovanteError) {
              newErrors[`${campo.id}_comprovante`] = comprovanteError;
            }

            // Validar pagador obrigatório quando há valor no campo
            const hasValue = campo.valor && parseFloat(campo.valor) > 0;
            if (hasValue && (!campo.pagador || campo.pagador.trim() === "")) {
              newErrors[`${campo.id}_pagador`] =
                "Pagador é obrigatório quando há valor no campo";
            }
          });
        break;
      }

      case "valor_venda": {
        // Validação do valor de venda
        const valorVendaError = validateField("valorVenda");
        if (valorVendaError) {
          newErrors["valorVenda"] = valorVendaError;
        }
        break;
      }

      // Validação de lucro comentada para uso futuro
      // case "lucro_cliente": {
      //   // Validação de lucro para todos os usuários
      //   const lucroError =
      //     validateField("lucroPercentualDesejado") ||
      //     validateField("lucroValorDesejado");
      //   if (lucroError) {
      //     newErrors["lucroPercentualDesejado"] = lucroError;
      //   }
      //   break;
      // }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const hasFieldError = (field: keyof FormCadastroData): boolean => {
    return !!errors[field];
  };

  const resetForm = () => {
    setFormData(initialFormData);
    setComprovantesState({});
    setCamposCustomizados([]);
    setErrors({});
  };

  const calculateTotals = () => {
    // Calcular custo total (excluindo valores pagos pelo cliente)
    // Os valores pagos pelo cliente não entram no cálculo de precificação,
    // mas continuam sendo mostrados nas planilhas para verificação
    const custoTotal = calculateCustoTotal(formData, camposCustomizados);

    // Calcular lucro em valor a partir do valor de venda informado
    const valorVenda = parseFloat(formData.valorVenda) / 100 || 0;
    const lucroValor = valorVenda - custoTotal; // Lucro = valor de venda - custo total

    // Lógica de cálculo de lucro comentada para uso futuro
    // const lucroPercentualDesejado =
    //   parseFloat(formData.lucroPercentualDesejado) / 100 || 0; // Converter centavos percentuais para decimal
    // const lucroValorDesejado =
    //   parseFloat(formData.lucroValorDesejado) / 100 || 0;

    // // Correção da fórmula: lucro como percentual do custo (mais intuitivo)
    // let precoVenda = custoTotal;
    // let lucroValor = 0;

    // if (lucroValorDesejado > 0) {
    //   // Se o usuário informou o lucro em valor, usar diretamente
    //   lucroValor = lucroValorDesejado;
    //   precoVenda = custoTotal + lucroValor;
    // } else if (lucroPercentualDesejado > 0) {
    //   // Se o usuário informou o lucro em percentual, calcular o valor
    //   lucroValor = custoTotal * (lucroPercentualDesejado / 100);
    //   precoVenda = custoTotal + lucroValor;
    // }

    // const lucroPercentual =
    //   custoTotal > 0 ? (lucroValor / custoTotal) * 100 : 0;

    return {
      custoTotal,
      lucroValor, // Valor Final substituído por Lucro em Valor
      // lucroPercentual,  // Campos de lucro comentados para uso futuro
      // precoVenda,
    };
  };

  // Funções para gerenciar campos customizados
  const adicionarCampoCustomizado = (
    nome: string,
    categoria: "processo" | "venda"
  ) => {
    const id = `custom_${Date.now()}_${Math.random()
      .toString(36)
      .substr(2, 9)}`;
    const novoCampo: CampoCustomizado = {
      id,
      nome,
      valor: "",
      pagador: "",
      categoria,
    };

    setCamposCustomizados((prev) => [...prev, novoCampo]);

    // Adicionar pagador no formData
    setFormData((prev) => ({
      ...prev,
      pagadores: {
        ...prev.pagadores,
        [id]: "",
      },
    }));
  };

  const removerCampoCustomizado = (id: string) => {
    setCamposCustomizados((prev) => prev.filter((campo) => campo.id !== id));

    // Remover comprovante se existir
    setComprovantesState((prev) => {
      const newState = { ...prev };
      delete newState[id];
      return newState;
    });

    // Remover pagador do formData
    setFormData((prev) => {
      const newPagadores = { ...prev.pagadores };
      delete newPagadores[id];
      return {
        ...prev,
        pagadores: newPagadores,
      };
    });
  };

  const atualizarCampoCustomizado = (
    id: string,
    campo: Partial<CampoCustomizado>
  ) => {
    setCamposCustomizados((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...campo } : item))
    );

    // Se atualizou o pagador, atualizar no formData também
    if (campo.pagador !== undefined) {
      setFormData((prev) => ({
        ...prev,
        pagadores: {
          ...prev.pagadores,
          [id]: campo.pagador || "",
        },
      }));
    }
  };

  return (
    <FormCadastroContext.Provider
      value={{
        formData,
        updateFormData,
        updatePagador,
        resetForm,
        calculateTotals,
        comprovantes,
        setComprovante,
        removeComprovante,
        errors,
        validateTab,
        validateField,
        clearFieldError,
        hasFieldError,
        camposCustomizados,
        adicionarCampoCustomizado,
        removerCampoCustomizado,
        atualizarCampoCustomizado,
      }}
    >
      {children}
    </FormCadastroContext.Provider>
  );
}

export function useFormCadastro() {
  const context = useContext(FormCadastroContext);
  if (!context) {
    throw new Error(
      "useFormCadastro deve ser usado dentro de FormCadastroProvider"
    );
  }
  return context;
}
