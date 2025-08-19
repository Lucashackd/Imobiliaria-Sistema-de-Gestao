import { useState, useMemo, useEffect, useCallback } from "react";
import { X, Search } from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Alert } from "../ui/alert";
import { InputCustosTab } from "../Inputs/input-custos-tab";
import type { Cliente, ComprovanteInfo } from "@/types/cliente";
import { useClientes } from "@/contexts/cliente-context";
import { useAuth } from "@/contexts/auth-context";
import { comprovantesService } from "../../services/firebase-comprovantes";
import {
  formatCPF,
  formatPhone,
  unformatCPF,
  unformatPhone,
  validateCPF,
  validatePhone,
  formatCurrencyInput,
  unformatCurrencyAsInteger,
} from "../../lib/formatters";

interface EditClienteModalProps {
  cliente: Cliente;
  isOpen: boolean;
  onClose: (clienteAtualizado?: Cliente) => void;
}

interface FormField {
  key: string;
  label: string;
  type: string;
  required?: boolean;
  placeholder?: string;
  special?: string;
  comprovanteId?: string;
  options?: Array<{ value: string; label: string }>;
}

export function EditClienteModal({
  cliente,
  isOpen,
  onClose,
}: EditClienteModalProps) {
  const { editarCliente } = useClientes();
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");

  const isFinanceiro = user?.role === "financeiro";

  // Campos restritos para usuários financeiros
  const restrictedFields = useMemo(
    () => [
      "saldoDevedorCaixa",
      "saldoDevedorConstrutora",
      // "lucroPercentualDesejado",  // Campos de lucro comentados para uso futuro
      // "lucroValorDesejado",
      // "precoVenda",
      "valorVenda",
      "lucroValor", // Valor Final substituído por Lucro em Valor
    ],
    []
  );

  // Initialize form data first
  const [formData, setFormData] = useState<Partial<Cliente>>({
    nome: cliente.nome,
    cpf: cliente.cpf,
    telefone: cliente.telefone,
    construtora: cliente.construtora,
    // Custos do processo (converter decimais do banco para centavos para POS)
    agua: (cliente.agua || 0) * 100,
    cartaoCredito: (cliente.cartaoCredito || 0) * 100,
    chequeEspecial: (cliente.chequeEspecial || 0) * 100,
    condominio: (cliente.condominio || 0) * 100,
    iptu: (cliente.iptu || 0) * 100,
    matricula: (cliente.matricula || 0) * 100,
    prestacaoHabitacional: (cliente.prestacaoHabitacional || 0) * 100,
    procuracao: (cliente.procuracao || 0) * 100,
    saldoDevedorCaixa: (cliente.saldoDevedorCaixa || 0) * 100,
    saldoDevedorConstrutora: (cliente.saldoDevedorConstrutora || 0) * 100,
    // Custos de venda (converter decimais do banco para centavos para POS)
    comissaoImobiliaria: (cliente.comissaoImobiliaria || 0) * 100,
    itbi: (cliente.itbi || 0) * 100,
    taxaVista: (cliente.taxaVista || 0) * 100,
    taxaCaixa: (cliente.taxaCaixa || 0) * 100,
    registroImoveis: (cliente.registroImoveis || 0) * 100,
    rcpm: (cliente.rcpm || 0) * 100,
    // Novos campos de venda
    valorVenda: (cliente.valorVenda || 0) * 100,
    lucroValor: cliente.lucroValor || 0, // Valor Final substituído por Lucro em Valor
    // Lucro (comentado para uso futuro)
    // lucroPercentualDesejado: (cliente.lucroPercentualDesejado || 0) * 100,
    // lucroValorDesejado: (cliente.lucroValorDesejado || 0) * 100,
    custoTotal: cliente.custoTotal || 0,
    // precoVenda: cliente.precoVenda || 0,
    // lucroValor: cliente.lucroValor || 0,
    // Campos customizados
    camposCustomizados: cliente.camposCustomizados || [],
  });

  // Estado para os pagadores
  const [pagadores, setPagadores] = useState<Record<string, string>>(() => {
    const pagadoresCliente = cliente.pagadores || {};
    // Filtrar valores undefined e garantir que temos apenas strings
    return Object.fromEntries(
      Object.entries(pagadoresCliente).filter(
        ([, value]) => value !== undefined
      )
    ) as Record<string, string>;
  });

  // Track original values for comparing changes - initialized after formData
  const [originalValues] = useState<typeof formData>(() => ({ ...formData }));

  // Estado para controlar se o modal foi inicializado - REMOVIDO pois não é mais necessário

  // Estados para campos formatados (para exibição)
  const [cpfFormatted, setCpfFormatted] = useState(formatCPF(cliente.cpf));
  const [telefoneFormatted, setTelefoneFormatted] = useState(
    formatPhone(cliente.telefone)
  );
  // Estados formatados de valor de venda comentados - agora usando campo simples
  // const [valorVendaFormatted, setValorVendaFormatted] = useState(
  //   formatCurrencyInput(((cliente.valorVenda || 0) * 100).toString())
  // );
  // Estados formatados de lucro comentados para uso futuro
  // const [lucroValorFormatted, setLucroValorFormatted] = useState(
  //   formatCurrencyInput(((cliente.lucroValorDesejado || 0) * 100).toString())
  // );
  // const [lucroPercentualFormatted, setLucroPercentualFormatted] = useState(
  //   formatPercentageAutoInput(
  //     ((cliente.lucroPercentualDesejado || 0) * 100).toString()
  //   )
  // );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingComprovantes, setIsLoadingComprovantes] = useState(false);
  const [comprovantesDetalhes, setComprovantesDetalhes] = useState<
    Record<string, ComprovanteInfo>
  >({});
  const [arquivosSelecionados, setArquivosSelecionados] = useState<
    Record<string, File>
  >({});
  // Estado para rastrear comprovantes removidos do storage
  const [comprovantesRemovidos, setComprovantesRemovidos] = useState<
    Record<string, string>
  >({});
  // Alert state and functions
  const [alert, setAlert] = useState<{
    type: "success" | "error";
    message: string;
    isVisible: boolean;
  }>({
    type: "success",
    message: "",
    isVisible: false,
  });

  const showAlert = useCallback(
    (type: "success" | "error", message: string) => {
      setAlert({ type, message, isVisible: true });
    },
    [setAlert]
  );

  const hideAlert = useCallback(() => {
    setAlert((prev) => ({ ...prev, isVisible: false }));
  }, [setAlert]);

  // Buscar detalhes dos comprovantes quando modal abrir
  useEffect(() => {
    if (isOpen) {
      setArquivosSelecionados({});
      setIsLoadingComprovantes(true);

      if (cliente.comprovantes) {
        // Filtrar comprovantes para remover valores undefined
        const comprovantesValidos = Object.fromEntries(
          Object.entries(cliente.comprovantes).filter(
            ([, url]) => url !== undefined
          )
        ) as Record<string, string>;

        comprovantesService
          .getComprovantesDetalhes(comprovantesValidos)
          .then((detalhes) => {
            setComprovantesDetalhes(detalhes);
          })
          .catch(() => {
            showAlert("error", "Erro ao carregar comprovantes existentes");
          })
          .finally(() => {
            setIsLoadingComprovantes(false);
          });
      } else {
        setComprovantesDetalhes({});
        setTimeout(() => {
          setIsLoadingComprovantes(false);
        }, 300);
      }
    }
  }, [isOpen, cliente.comprovantes, showAlert]);

  // Alert functions already defined above

  // Funções para gerenciar arquivos
  const handleFileSelect = (comprovanteId: string, file: File | null) => {
    setArquivosSelecionados((prev) => {
      const newFiles = { ...prev };
      if (file) {
        newFiles[comprovanteId] = file;
      } else {
        delete newFiles[comprovanteId];
      }
      return newFiles;
    });
  };

  const handleFileRemove = (comprovanteId: string) => {
    setArquivosSelecionados((prev) => {
      const newFiles = { ...prev };
      delete newFiles[comprovanteId];
      return newFiles;
    });
  };

  // Função para lidar com o foco nos campos de lucro (DESABILITADA)
  // const handleLucroFieldFocus = (fieldKey: string) => {
  //   setFormData((prev) => {
  //     const newFormData = { ...prev };

  //     // Ao focar em um campo de lucro, zerar o outro
  //     if (fieldKey === "lucroPercentualDesejado") {
  //       newFormData.lucroValorDesejado = 0;
  //     } else if (fieldKey === "lucroValorDesejado") {
  //       newFormData.lucroPercentualDesejado = 0;
  //     }

  //     return newFormData;
  //   });
  // };

  // Organizar campos em seções
  const fieldSections = useMemo(() => {
    // Dados pessoais
    const dadosPessoais: FormField[] = [
      {
        key: "nome",
        label: "Nome do Cliente",
        type: "text",
        required: true,
        placeholder: "Fulano da Silva",
      },
      {
        key: "cpf",
        label: "CPF",
        type: "text",
        required: true,
        placeholder: "000.000.000-00",
        special: "cpf", // Campo especial para formatação
      },
      {
        key: "telefone",
        label: "Telefone",
        type: "text",
        required: true,
        placeholder: "(00) 00000-0000",
        special: "phone", // Campo especial para formatação
      },
      {
        key: "construtora",
        label: "Nome da Construtora",
        type: "text",
        required: true,
        placeholder: "Construtora de Tal",
      },
    ];

    // Custos de processo
    const custosProcesso: FormField[] = [
      {
        key: "agua",
        label: "Água",
        type: "number",
        placeholder: "0.00",
        comprovanteId: "agua",
      },
      {
        key: "cartaoCredito",
        label: "Cartão de Crédito",
        type: "number",
        placeholder: "0.00",
        comprovanteId: "cartaoCredito",
      },
      {
        key: "chequeEspecial",
        label: "Cheque Especial",
        type: "number",
        placeholder: "0.00",
        comprovanteId: "chequeEspecial",
      },
      {
        key: "condominio",
        label: "Condomínio",
        type: "number",
        placeholder: "0.00",
        comprovanteId: "condominio",
      },
      {
        key: "iptu",
        label: "IPTU",
        type: "number",
        placeholder: "0.00",
        comprovanteId: "iptu",
      },
      {
        key: "matricula",
        label: "Matrícula",
        type: "number",
        placeholder: "0.00",
        comprovanteId: "matricula",
      },
      {
        key: "prestacaoHabitacional",
        label: "Prestação Habitacional",
        type: "number",
        placeholder: "0.00",
        comprovanteId: "prestacaoHabitacional",
      },
      {
        key: "procuracao",
        label: "Procuração",
        type: "number",
        placeholder: "0.00",
        comprovanteId: "procuracao",
      },
      {
        key: "saldoDevedorCaixa",
        label: "Saldo Devedor Caixa",
        type: "number",
        placeholder: "0.00",
        comprovanteId: "saldoDevedorCaixa",
      },
      {
        key: "saldoDevedorConstrutora",
        label: "Saldo Devedor Construtora",
        type: "number",
        placeholder: "0.00",
        comprovanteId: "saldoDevedorConstrutora",
      },
    ];

    // Custos de venda
    const custosVenda: FormField[] = [
      {
        key: "comissaoImobiliaria",
        label: "Comissão Imobiliária",
        type: "number",
        placeholder: "0.00",
        comprovanteId: "comissaoImobiliaria",
      },
      {
        key: "itbi",
        label: "ITBI",
        type: "number",
        placeholder: "0.00",
        comprovanteId: "itbi",
      },
      {
        key: "taxaVista",
        label: "Taxa Vista",
        type: "number",
        placeholder: "0.00",
        comprovanteId: "taxaVista",
      },
      {
        key: "taxaCaixa",
        label: "Taxa Caixa",
        type: "number",
        placeholder: "0.00",
        comprovanteId: "taxaCaixa",
      },
      {
        key: "registroImoveis",
        label: "Registro de Imóveis",
        type: "number",
        placeholder: "0.00",
        comprovanteId: "registroImoveis",
      },
      {
        key: "rcpm",
        label: "RCPM",
        type: "number",
        placeholder: "0.00",
        comprovanteId: "rcpm",
      },
    ];

    // Valor de Venda
    const valorVenda: FormField[] = [
      {
        key: "valorVenda",
        label: "Valor de Venda (R$)",
        type: "text",
        placeholder: "0,00",
        special: "currency", // Campo especial para formatação monetária
      },
    ];

    // Campos customizados separados por categoria
    const customFieldsProcesso: FormField[] = [];
    const customFieldsVenda: FormField[] = [];

    (cliente.camposCustomizados || []).forEach((campo) => {
      const field: FormField = {
        key: `custom_${campo.id}`,
        label: campo.nome,
        type: "number",
        placeholder: "0.00",
        comprovanteId: campo.id,
      };

      if (campo.categoria === "processo") {
        customFieldsProcesso.push(field);
      } else {
        customFieldsVenda.push(field);
      }
    });

    // Filtrar campos restritos para usuários financeiros
    const filterRestrictedFields = (fields: FormField[]) =>
      isFinanceiro
        ? fields.filter((field) => !restrictedFields.includes(field.key))
        : fields;

    // Aplicar filtro de busca se houver termo de pesquisa
    const applySearchFilter = (fields: FormField[]) => {
      if (!searchTerm.trim()) return fields;
      return fields.filter(
        (field) =>
          field.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
          field.key.toLowerCase().includes(searchTerm.toLowerCase())
      );
    };

    return {
      dadosPessoais: applySearchFilter(filterRestrictedFields(dadosPessoais)),
      custosProcesso: applySearchFilter(
        filterRestrictedFields([...custosProcesso, ...customFieldsProcesso])
      ),
      custosVenda: applySearchFilter(
        filterRestrictedFields([...custosVenda, ...customFieldsVenda])
      ),
      valorVenda: applySearchFilter(filterRestrictedFields(valorVenda)),
    };
  }, [searchTerm, cliente.camposCustomizados, isFinanceiro, restrictedFields]);

  const updateFormData = (key: string, value: string | number) => {
    setFormData((prev) => {
      const newData = { ...prev };

      // Verificar se é um campo customizado
      if (key.startsWith("custom_")) {
        const campoId = key.replace("custom_", "");
        const camposCustomizados = [...(newData.camposCustomizados || [])];

        // Encontrar o campo customizado e atualizar seu valor
        const campoIndex = camposCustomizados.findIndex(
          (campo) => campo.id === campoId
        );
        if (campoIndex !== -1) {
          // Converter de centavos para decimal, assim como os campos estáticos
          const valorEmCentavos =
            typeof value === "string" ? parseFloat(value) || 0 : value;
          const valorEmDecimal = valorEmCentavos / 100;

          camposCustomizados[campoIndex] = {
            ...camposCustomizados[campoIndex],
            valor: valorEmDecimal,
          };
          newData.camposCustomizados = camposCustomizados;
        }

        // Para campos customizados, também verificar comprovantes
        const valorOriginal =
          cliente.camposCustomizados?.find((c) => c.id === campoId)?.valor || 0;
        const valorNovoEmCentavos =
          typeof value === "string" ? parseFloat(value) || 0 : value;
        const valorNovoEmDecimal = valorNovoEmCentavos / 100;

        // Se o valor foi alterado e existe comprovante, marcar para remoção
        if (
          valorOriginal !== valorNovoEmDecimal &&
          comprovantesDetalhes[campoId]
        ) {
          setComprovantesRemovidos((prevRemovidos) => ({
            ...prevRemovidos,
            [campoId]: comprovantesDetalhes[campoId].url,
          }));

          // Remover o comprovante dos detalhes para que não apareça mais na UI
          setComprovantesDetalhes((prevDetalhes) => {
            const novosDetalhes = { ...prevDetalhes };
            delete novosDetalhes[campoId];
            return novosDetalhes;
          });

          // Remover arquivo selecionado se houver
          setArquivosSelecionados((prevArquivos) => {
            const novosArquivos = { ...prevArquivos };
            delete novosArquivos[campoId];
            return novosArquivos;
          });
        }

        // Zerar os campos quando campo customizado é alterado (comentado pois não há mais campos de lucro)
        // newData.lucroPercentualDesejado = 0;
        // newData.lucroValorDesejado = 0;

        // Atualizar os estados de formatação também (comentado)
        // setLucroPercentualFormatted("0,00");
        // setLucroValorFormatted("0,00");

        return newData;
      }

      // Para campos normais, continuar com a lógica existente
      Object.assign(newData, { [key]: value });

      // Lista de campos de custos (sem os campos diversos que foram removidos)
      const custoFields = [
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
      ];

      // Se alterou um campo de custo, verificar se precisa remover comprovante
      if (custoFields.includes(key)) {
        const valorOriginal =
          originalValues[key as keyof typeof originalValues];
        const valorNovo = value;

        // Se o valor foi alterado e existe comprovante, marcar para remoção
        if (valorOriginal !== valorNovo && comprovantesDetalhes[key]) {
          setComprovantesRemovidos((prevRemovidos) => ({
            ...prevRemovidos,
            [key]: comprovantesDetalhes[key].url,
          }));

          // Remover o comprovante dos detalhes para que não apareça mais na UI
          setComprovantesDetalhes((prevDetalhes) => {
            const novosDetalhes = { ...prevDetalhes };
            delete novosDetalhes[key];
            return novosDetalhes;
          });

          // Remover arquivo selecionado se houver
          setArquivosSelecionados((prevArquivos) => {
            const novosArquivos = { ...prevArquivos };
            delete novosArquivos[key];
            return novosArquivos;
          });
        }

        // Zerar os campos quando custo é alterado (comentado pois não há mais campos de lucro)
        // newData.lucroPercentualDesejado = 0;
        // newData.lucroValorDesejado = 0;

        // Atualizar os estados de formatação também (comentado)
        // setLucroPercentualFormatted("0,00");
        // setLucroValorFormatted("0,00");
      }

      // Lógica de conversão automática entre campos de lucro (comentada para uso futuro)
      // if (key === "lucroPercentualDesejado" || key === "lucroValorDesejado") {
      //   // Calcular custo total atual (excluindo valores pagos pelo cliente)
      //   const custos = [
      //     "agua",
      //     "cartaoCredito",
      //     "chequeEspecial",
      //     "condominio",
      //     "iptu",
      //     "matricula",
      //     "prestacaoHabitacional",
      //     "procuracao",
      //     "saldoDevedorCaixa",
      //     "saldoDevedorConstrutora",
      //     "comissaoImobiliaria",
      //     "itbi",
      //     "taxaVista",
      //     "taxaCaixa",
      //     "registroImoveis",
      //     "rcpm",
      //   ] as const;

      //   const custoTotal = custos.reduce((total, campo) => {
      //     const valor =
      //       parseFloat(newData[campo]?.toString() || "0") / 100 || 0;

      //     // Verificar se o pagador é "cliente" - se for, não incluir no custo total
      //     const pagadorAtual = pagadores[campo];
      //     if (pagadorAtual === "cliente") {
      //       return total; // Não somar valores pagos pelo cliente
      //     }

      //     return total + valor;
      //   }, 0);

      //   // Adicionar campos customizados ao custo total para cálculo de lucros (excluindo pagos pelo cliente)
      //   const custoCustomizado = (newData.camposCustomizados || []).reduce(
      //     (total, campo) => {
      //       // Verificar se o pagador é "cliente" - se for, não incluir no custo total
      //       const pagadorAtual = pagadores[campo.id];
      //       if (pagadorAtual === "cliente") {
      //         return total; // Não somar valores pagos pelo cliente
      //       }

      //       return total + (campo.valor || 0);
      //     },
      //     0
      //   );

      //   const custoTotalCompleto = custoTotal + custoCustomizado;

      //   if (key === "lucroPercentualDesejado" && custoTotalCompleto > 0) {
      //     // Se alterou o percentual, calcular o valor correspondente
      //     // value já vem em centavos percentuais (ex: 1000 para 10,00%)
      //     const percentualDecimal = parseFloat(value.toString()) / 100 || 0; // 1000 → 10.00%
      //     const lucroValor = custoTotalCompleto * (percentualDecimal / 100); // ex: 10.00 * (10.00/100) = 1.00
      //     const lucroValorCentavos = Math.round(lucroValor * 100); // 1.00 → 100 centavos
      //     newData.lucroValorDesejado = lucroValorCentavos;

      //     // Atualizar o estado de formatação do campo de valor
      //     setLucroValorFormatted(
      //       formatCurrencyInput(lucroValorCentavos.toString())
      //     );
      //   } else if (key === "lucroValorDesejado" && custoTotalCompleto > 0) {
      //     // Se alterou o valor, calcular o percentual correspondente
      //     // value já vem em centavos monetários (ex: 100 para R$ 1,00)
      //     const valorLucroDecimal = parseFloat(value.toString()) / 100 || 0; // 100 → 1.00
      //     const percentual = (valorLucroDecimal / custoTotalCompleto) * 100; // (1.00/10.00) * 100 = 10%
      //     const percentualCentavos = Math.round(percentual * 100); // 10% → 1000 centavos percentuais
      //     newData.lucroPercentualDesejado = percentualCentavos;

      //     // Atualizar o estado de formatação do campo de percentual
      //     setLucroPercentualFormatted(
      //       formatPercentageAutoInput(percentualCentavos.toString())
      //     );
      //   }
      // }

      return newData;
    });

    // Limpar erro do campo quando o usuário começar a digitar
    if (errors[key]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[key];
        return newErrors;
      });
    }
  };

  // Função para atualizar pagadores
  const updatePagador = (campo: string, pagador: string) => {
    setPagadores((prev) => ({
      ...prev,
      [campo]: pagador,
    }));

    // Sempre zerar os campos quando qualquer pagador for alterado (comentado pois não há mais campos de lucro)
    // setFormData((prevFormData) => ({
    //   ...prevFormData,
    //   lucroPercentualDesejado: 0,
    //   lucroValorDesejado: 0,
    // }));

    // Atualizar os estados de formatação também (comentado)
    // setLucroPercentualFormatted("0,00");
    // setLucroValorFormatted("0,00");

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

  // Calcular totais em tempo real usando useMemo
  const calculatedTotals = useMemo(() => {
    const custos = [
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

    // Calcular total dos campos estáticos (excluindo pagos pelo cliente)
    const custoEstatico = custos.reduce((total, campo) => {
      const valor = parseFloat(formData[campo]?.toString() || "0") / 100 || 0;

      // Verificar se o pagador é "cliente" - se for, não incluir no custo total
      const pagador = pagadores[campo];
      if (pagador === "cliente") {
        return total; // Não somar valores pagos pelo cliente
      }

      return total + valor;
    }, 0);

    // Calcular total dos campos customizados (excluindo pagos pelo cliente)
    const custoCustomizado = (formData.camposCustomizados || []).reduce(
      (total, campo) => {
        // Verificar se o pagador é "cliente" - se for, não incluir no custo total
        const pagador = pagadores[campo.id];
        if (pagador === "cliente") {
          return total; // Não somar valores pagos pelo cliente
        }

        return total + (campo.valor || 0);
      },
      0
    );

    const custoTotal = custoEstatico + custoCustomizado;

    // Calcular valores baseado no valor de venda
    const valorVenda =
      parseFloat(formData.valorVenda?.toString() || "0") / 100 || 0;
    const lucroValor = valorVenda - custoTotal; // Lucro = valorVenda - custoTotal

    // Código de lucro comentado para uso futuro
    // // Calcular lucro baseado nos valores atuais de lucro desejado
    // const lucroPercentualDesejado =
    //   parseFloat(formData.lucroPercentualDesejado?.toString() || "0") / 100 ||
    //   0;
    // const lucroValorDesejado =
    //   parseFloat(formData.lucroValorDesejado?.toString() || "0") / 100 || 0;

    // let precoVenda = custoTotal;
    // let lucroValor = 0;
    // let lucroPercentual = 0;

    // if (lucroValorDesejado > 0) {
    //   lucroValor = lucroValorDesejado;
    //   precoVenda = custoTotal + lucroValor;
    //   lucroPercentual = custoTotal > 0 ? (lucroValor / custoTotal) * 100 : 0;
    // } else if (lucroPercentualDesejado > 0) {
    //   lucroPercentual = lucroPercentualDesejado;
    //   lucroValor = custoTotal * (lucroPercentual / 100);
    //   precoVenda = custoTotal + lucroValor;
    // }

    return {
      custoTotal,
      lucroValor, // Valor Final substituído por Lucro em Valor
      // lucroPercentual,  // Campos de lucro comentados para uso futuro
      // precoVenda,
    };
  }, [formData, pagadores]);

  // Função para calcular totais em tempo real (usada na exibição dos resultados)
  const calculateTotals = useCallback(() => {
    return calculatedTotals;
  }, [calculatedTotals]);

  // Atualizar o formData com os totais calculados apenas quando necessário
  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      custoTotal: calculatedTotals.custoTotal,
      // Campos de lucro comentados - substituídos por valorVenda
      // precoVenda: calculatedTotals.precoVenda,
      lucroValor: calculatedTotals.lucroValor, // Valor Final substituído por Lucro em Valor
    }));
  }, [
    calculatedTotals.custoTotal,
    // calculatedTotals.precoVenda,
    calculatedTotals.lucroValor, // Valor Final substituído por Lucro em Valor
  ]);
  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // Validar campos obrigatórios
    if (!formData.nome?.trim()) {
      newErrors.nome = "Nome é obrigatório";
    }
    if (!formData.cpf) {
      newErrors.cpf = "CPF é obrigatório";
    } else if (!validateCPF(cpfFormatted)) {
      newErrors.cpf = "CPF inválido";
    }
    if (!formData.telefone?.trim()) {
      newErrors.telefone = "Telefone é obrigatório";
    } else if (!validatePhone(telefoneFormatted)) {
      newErrors.telefone = "Telefone inválido";
    }
    if (!formData.construtora?.trim()) {
      newErrors.construtora = "Nome da construtora é obrigatório";
    }

    // Validação de valor de venda (apenas se usuário não é financeiro)
    if (!isFinanceiro) {
      if (formData.valorVenda !== undefined && formData.valorVenda < 0) {
        newErrors.valorVenda = "Valor de venda deve ser maior ou igual a zero";
      }
    }

    // Validação de percentual de lucro comentada - substituída por valorVenda
    // if (!isFinanceiro) {
    //   const hasLucroPercentual =
    //     formData.lucroPercentualDesejado !== undefined &&
    //     formData.lucroPercentualDesejado !== null &&
    //     formData.lucroPercentualDesejado.toString().trim() !== "";
    //   if (hasLucroPercentual) {
    //     const lucroPercentualCentavos = parseFloat(
    //       (formData.lucroPercentualDesejado || 0).toString()
    //     );
    //     const lucroPercentualDecimal = lucroPercentualCentavos / 100;
    //     if (isNaN(lucroPercentualDecimal) || lucroPercentualDecimal <= 0) {
    //       newErrors.lucroPercentualDesejado =
    //         "Percentual de lucro deve ser maior que zero";
    //     }
    //   }
    // }

    // Validar obrigatoriedade de comprovantes: todos os campos de custo com valor > 0 exigem anexo, e chequeEspecial exige sempre
    const camposComprovante = [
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
    ];
    camposComprovante.forEach((campo) => {
      const valor = formData[campo as keyof typeof formData];
      const valorOriginal =
        originalValues[campo as keyof typeof originalValues];
      const temValor =
        valor !== undefined &&
        valor !== null &&
        parseFloat(valor.toString()) > 0;
      const valorAlterado = valor !== valorOriginal;
      const temArquivoNovo = arquivosSelecionados[campo];
      const temArquivoExistente = comprovantesDetalhes[campo]?.url;

      // Campos que não exigem comprovantes
      const camposNaoObrigatorios = [
        "agua",
        "cartaoCredito",
        "chequeEspecial",
        "contaCaixa",
      ];

      if (temValor && !camposNaoObrigatorios.includes(campo)) {
        if (valorAlterado) {
          // Se valor foi alterado, exigir novo comprovante
          if (!temArquivoNovo) {
            newErrors[`${campo}_comprovante`] =
              "Anexe um novo comprovante ao alterar o valor.";
          }
        } else if (!temArquivoNovo && !temArquivoExistente) {
          // Se valor não foi alterado, aceitar comprovante já existente OU novo
          newErrors[`${campo}_comprovante`] =
            "Comprovante é obrigatório quando há valor informado";
        }
      }
    });

    // Validar campos customizados
    (formData.camposCustomizados || []).forEach((campoCustomizado) => {
      const campoId = campoCustomizado.id;
      const valor = campoCustomizado.valor;
      const valorOriginal =
        cliente.camposCustomizados?.find((c) => c.id === campoId)?.valor || 0;
      const temValor = valor !== undefined && valor !== null && valor > 0;
      const valorAlterado = valor !== valorOriginal;
      const temArquivoNovo = arquivosSelecionados[campoId];
      const temArquivoExistente = comprovantesDetalhes[campoId]?.url;
      const pagador = pagadores[campoId];

      // Validar comprovante se tem valor
      if (temValor) {
        if (valorAlterado) {
          // Se valor foi alterado, exigir novo comprovante
          if (!temArquivoNovo) {
            newErrors[`${campoId}_comprovante`] =
              "Anexe um novo comprovante ao alterar o valor.";
          }
        } else if (!temArquivoNovo && !temArquivoExistente) {
          // Se valor não foi alterado, aceitar comprovante já existente OU novo
          newErrors[`${campoId}_comprovante`] =
            "Comprovante é obrigatório quando há valor informado";
        }
      }

      // Validar pagador se tem valor
      if (temValor && (!pagador || pagador.trim() === "")) {
        newErrors[`${campoId}_pagador`] =
          "Pagador é obrigatório quando há valor no campo";
      }
    });

    // Validar pagadores obrigatórios quando há valor no campo
    camposComprovante.forEach((campo) => {
      const valor = formData[campo as keyof typeof formData];
      const temValor =
        valor !== undefined &&
        valor !== null &&
        parseFloat(valor.toString()) > 0;
      const pagador = pagadores[campo];

      if (temValor && (!pagador || pagador.trim() === "")) {
        newErrors[`${campo}_pagador`] =
          "Pagador é obrigatório quando há valor no campo";
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    try {
      // Calcular os totais antes de sanitizar
      const totals = calculateTotals();

      // Sanitizar dados antes de enviar - converter centavos para decimais
      const sanitizedFormData = { ...formData };

      // Lista de campos numéricos monetários (que estão em centavos)
      const monetaryFields = [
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
        "valorVenda", // Novo campo de valor de venda
        // "lucroValorDesejado", // Campo de lucro comentado para uso futuro
      ];

      // Lista de campos percentuais (que estão em centavos percentuais)
      const percentageFields = ["lucroPercentualDesejado"];

      // Converter campos monetários de centavos para decimais
      monetaryFields.forEach((field) => {
        const value = sanitizedFormData[field as keyof Cliente];
        if (value === "" || value === undefined || value === null) {
          (sanitizedFormData as Record<string, unknown>)[field] = 0;
        } else {
          // Converter centavos para decimal (R$ 1,00 = 100 centavos → 1.00)
          (sanitizedFormData as Record<string, unknown>)[field] =
            parseFloat(value.toString()) / 100;
        }
      });

      // Converter campos percentuais de centavos percentuais para decimais
      percentageFields.forEach((field) => {
        const value = sanitizedFormData[field as keyof Cliente];
        if (value === "" || value === undefined || value === null) {
          (sanitizedFormData as Record<string, unknown>)[field] = 0;
        } else {
          // Converter centavos percentuais para decimal (10% = 1000 centavos → 10.00)
          (sanitizedFormData as Record<string, unknown>)[field] =
            parseFloat(value.toString()) / 100;
        }
      });

      // Adicionar os campos calculados
      (sanitizedFormData as Record<string, unknown>).custoTotal =
        totals.custoTotal;
      // Campos de lucro comentados - substituídos por valorVenda
      // (sanitizedFormData as Record<string, unknown>).precoVenda =
      //   totals.precoVenda;
      (sanitizedFormData as Record<string, unknown>).lucroValor =
        totals.lucroValor; // Valor Final substituído por Lucro em Valor

      // CPF e telefone precisam ser desformatados
      sanitizedFormData.cpf = unformatCPF(cpfFormatted); // Remove formatação mas mantém como string
      sanitizedFormData.telefone = unformatPhone(telefoneFormatted);

      // Adicionar pagadores filtrados (remover valores vazios)
      (sanitizedFormData as Record<string, unknown>).pagadores =
        Object.fromEntries(
          Object.entries(pagadores).filter(
            ([, value]) => value && value.trim() !== ""
          )
        );

      // Excluir comprovantes removidos do storage
      for (const [campo, url] of Object.entries(comprovantesRemovidos)) {
        try {
          await comprovantesService.deleteComprovante(url);
        } catch (error) {
          console.error(`Erro ao excluir comprovante ${campo}:`, error);
          // Não impedir o processo por erro de exclusão
        }
      }

      // Upload dos novos arquivos selecionados
      const novosComprovantes: Record<string, string> = {};
      const comprovantesExistentes = cliente.comprovantes || {};

      // Remover comprovantes excluídos da lista existente
      const comprovantesLimpos = Object.fromEntries(
        Object.entries(comprovantesExistentes).filter(
          ([campo]) => !comprovantesRemovidos[campo]
        )
      );

      for (const [comprovanteId, file] of Object.entries(
        arquivosSelecionados
      )) {
        try {
          const fileUrl = await comprovantesService.uploadComprovante(
            cliente.id,
            comprovanteId,
            file
          );
          novosComprovantes[comprovanteId] = fileUrl;
        } catch {
          throw new Error(`Erro ao fazer upload do arquivo ${comprovanteId}`);
        }
      }

      // Combinar comprovantes limpos (sem os removidos) com os novos
      const todosComprovantes = {
        ...comprovantesLimpos,
        ...novosComprovantes,
      };

      // Sempre enviar comprovantes atualizados se houve remoções ou novos uploads
      if (
        Object.keys(novosComprovantes).length > 0 ||
        Object.keys(comprovantesRemovidos).length > 0
      ) {
        // Filtrar valores undefined dos comprovantes antes de atribuir
        const comprovantesLimpos = Object.fromEntries(
          Object.entries(todosComprovantes).filter(
            ([, url]) => url !== undefined
          )
        ) as Record<string, string>;

        // Adicionar comprovantes aos dados sanitizados
        (
          sanitizedFormData as Partial<Cliente> & {
            comprovantes?: Record<string, string>;
          }
        ).comprovantes = comprovantesLimpos;
      }

      const success = await editarCliente(cliente.id, sanitizedFormData);
      if (success) {
        showAlert("success", "Cliente atualizado com sucesso!");
        const clienteAtualizado: Cliente = {
          ...cliente,
          ...sanitizedFormData,
          updatedAt: new Date(),
        };
        onClose(clienteAtualizado);
      } else {
        showAlert("error", "Erro ao atualizar cliente. Tente novamente.");
      }
    } catch {
      showAlert("error", "Erro inesperado. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  // Verificar se há erros para aplicar borda vermelha
  const hasErrors = Object.keys(errors).length > 0;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div
        className={`bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] flex flex-col ${
          hasErrors ? "border-2 border-red-400" : ""
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">
            Editar Cliente - {cliente.nome}
          </h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onClose()}
            className="h-8 w-8 p-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Search Bar */}
        <div className="p-6 border-b bg-gray-50">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              type="text"
              placeholder="Buscar campo por nome..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
              disabled={isLoadingComprovantes}
            />
          </div>
        </div>

        {/* Loading de comprovantes */}
        {isLoadingComprovantes || isLoading ? (
          <div className="flex-1 flex items-center justify-center p-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">
                {isLoadingComprovantes && "Carregando dados do cliente"}
                {isLoading && "Atualizando cliente"}
              </h3>
              <p className="text-gray-500">
                {isLoadingComprovantes &&
                  "Verificando comprovantes existentes..."}
                {isLoading &&
                  "Salvando alterações e fazendo upload dos comprovantes..."}
              </p>
            </div>
          </div>
        ) : (
          /* Form */
          <form
            onSubmit={handleSubmit}
            className="flex-1 overflow-y-auto relative"
          >
            {/* Loading overlay durante submit */}

            <div className="p-6">
              {/* Seção: Dados Pessoais */}
              {fieldSections.dadosPessoais.length > 0 && (
                <div className="mb-8">
                  <div className="flex items-center mb-4">
                    <div className="bg-blue-100 p-2 rounded-lg mr-3">
                      <svg
                        className="w-5 h-5 text-blue-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                        />
                      </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-800">
                      Dados Pessoais
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-6 border-b border-gray-200">
                    {fieldSections.dadosPessoais.map((field: FormField) => (
                      <div key={field.key}>
                        {/* Dados pessoais normalmente não têm comprovantes, usar Input tradicional */}
                        <div className="flex flex-col gap-1">
                          <Label
                            htmlFor={field.key}
                            className="text-sm font-medium"
                          >
                            {field.label}
                            {field.required && (
                              <span className="text-red-500 ml-1">*</span>
                            )}
                          </Label>
                          <Input
                            type={field.type}
                            id={field.key}
                            placeholder={field.placeholder}
                            maxLength={
                              field.special === "cpf"
                                ? 14
                                : field.special === "phone"
                                ? 15
                                : undefined
                            }
                            value={(() => {
                              const value =
                                formData[field.key as keyof Cliente];
                              if (value instanceof Date) {
                                return value.toISOString().split("T")[0];
                              }
                              if (field.special === "cpf") {
                                return cpfFormatted;
                              }
                              if (field.special === "phone") {
                                return telefoneFormatted;
                              }
                              return value?.toString() || "";
                            })()}
                            onChange={(e) => {
                              const inputValue = e.target.value;
                              if (field.special === "cpf") {
                                const formatted = formatCPF(inputValue);
                                setCpfFormatted(formatted);
                                const unformatted = unformatCPF(formatted);
                                updateFormData(field.key, unformatted);
                                return;
                              }
                              if (field.special === "phone") {
                                const formatted = formatPhone(inputValue);
                                setTelefoneFormatted(formatted);
                                const unformatted = unformatPhone(formatted);
                                updateFormData(field.key, unformatted);
                                return;
                              }
                              updateFormData(field.key, inputValue);
                            }}
                            onFocus={(e) => {
                              e.target.select();
                            }}
                            className={
                              errors[field.key] ? "border-red-500" : ""
                            }
                            disabled={false}
                          />
                          {errors[field.key] && (
                            <span className="text-red-500 text-xs">
                              {errors[field.key]}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Seção: Custos do Processo */}
              {fieldSections.custosProcesso.length > 0 && (
                <div className="mb-8">
                  <div className="flex items-center mb-4">
                    <div className="bg-orange-100 p-2 rounded-lg mr-3">
                      <svg
                        className="w-5 h-5 text-orange-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-800">
                      Custos do Processo
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-6 border-b border-gray-200">
                    {fieldSections.custosProcesso.map((field: FormField) => (
                      <div key={field.key}>
                        <InputCustosTab
                          title={field.label}
                          comprovanteId={field.comprovanteId!}
                          value={(() => {
                            if (field.key.startsWith("custom_")) {
                              const campoId = field.key.replace("custom_", "");
                              const campoCustomizado =
                                formData.camposCustomizados?.find(
                                  (c) => c.id === campoId
                                );
                              const valorEmDecimal =
                                campoCustomizado?.valor || 0;
                              const valorEmCentavos = Math.round(
                                valorEmDecimal * 100
                              );
                              return valorEmCentavos.toString();
                            }
                            const value = formData[field.key as keyof Cliente];
                            return value?.toString() || "";
                          })()}
                          onChange={(value) => {
                            updateFormData(field.key, value);
                          }}
                          disabled={
                            isFinanceiro && restrictedFields.includes(field.key)
                          }
                          valueChanged={(() => {
                            if (field.key.startsWith("custom_")) {
                              const campoId = field.key.replace("custom_", "");
                              const valorAtual =
                                formData.camposCustomizados?.find(
                                  (c) => c.id === campoId
                                )?.valor || 0;
                              const valorOriginal =
                                cliente.camposCustomizados?.find(
                                  (c) => c.id === campoId
                                )?.valor || 0;
                              return (
                                Math.abs(valorAtual - valorOriginal) > 0.001
                              );
                            }
                            return (
                              formData[field.key as keyof typeof formData] !==
                              originalValues[field.key as keyof typeof formData]
                            );
                          })()}
                          existingUrl={
                            comprovantesDetalhes[field.comprovanteId!]?.url
                          }
                          existingFileName={
                            comprovantesDetalhes[field.comprovanteId!]?.fileName
                          }
                          existingUploadDate={
                            comprovantesDetalhes[field.comprovanteId!]
                              ?.uploadedAt
                          }
                          currentFile={
                            arquivosSelecionados[field.comprovanteId!] || null
                          }
                          onFileSelect={(file) =>
                            handleFileSelect(field.comprovanteId!, file)
                          }
                          onFileRemove={() =>
                            handleFileRemove(field.comprovanteId!)
                          }
                          disableDownload={
                            isFinanceiro && restrictedFields.includes(field.key)
                          }
                          pagador={pagadores[field.comprovanteId!] || ""}
                          onPagadorChange={(pagador) =>
                            updatePagador(field.comprovanteId!, pagador)
                          }
                          externalErrors={errors}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Seção: Custos da Venda */}
              {fieldSections.custosVenda.length > 0 && (
                <div className="mb-8">
                  <div className="flex items-center mb-4">
                    <div className="bg-red-100 p-2 rounded-lg mr-3">
                      <svg
                        className="w-5 h-5 text-red-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"
                        />
                      </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-800">
                      Custos da Venda
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-6 border-b border-gray-200">
                    {fieldSections.custosVenda.map((field: FormField) => (
                      <div key={field.key}>
                        <InputCustosTab
                          title={field.label}
                          comprovanteId={field.comprovanteId!}
                          value={(() => {
                            if (field.key.startsWith("custom_")) {
                              const campoId = field.key.replace("custom_", "");
                              const campoCustomizado =
                                formData.camposCustomizados?.find(
                                  (c) => c.id === campoId
                                );
                              const valorEmDecimal =
                                campoCustomizado?.valor || 0;
                              const valorEmCentavos = Math.round(
                                valorEmDecimal * 100
                              );
                              return valorEmCentavos.toString();
                            }
                            const value = formData[field.key as keyof Cliente];
                            return value?.toString() || "";
                          })()}
                          onChange={(value) => {
                            updateFormData(field.key, value);
                          }}
                          disabled={
                            isFinanceiro && restrictedFields.includes(field.key)
                          }
                          valueChanged={(() => {
                            if (field.key.startsWith("custom_")) {
                              const campoId = field.key.replace("custom_", "");
                              const valorAtual =
                                formData.camposCustomizados?.find(
                                  (c) => c.id === campoId
                                )?.valor || 0;
                              const valorOriginal =
                                cliente.camposCustomizados?.find(
                                  (c) => c.id === campoId
                                )?.valor || 0;
                              return (
                                Math.abs(valorAtual - valorOriginal) > 0.001
                              );
                            }
                            return (
                              formData[field.key as keyof typeof formData] !==
                              originalValues[field.key as keyof typeof formData]
                            );
                          })()}
                          existingUrl={
                            comprovantesDetalhes[field.comprovanteId!]?.url
                          }
                          existingFileName={
                            comprovantesDetalhes[field.comprovanteId!]?.fileName
                          }
                          existingUploadDate={
                            comprovantesDetalhes[field.comprovanteId!]
                              ?.uploadedAt
                          }
                          currentFile={
                            arquivosSelecionados[field.comprovanteId!] || null
                          }
                          onFileSelect={(file) =>
                            handleFileSelect(field.comprovanteId!, file)
                          }
                          onFileRemove={() =>
                            handleFileRemove(field.comprovanteId!)
                          }
                          disableDownload={
                            isFinanceiro && restrictedFields.includes(field.key)
                          }
                          pagador={pagadores[field.comprovanteId!] || ""}
                          onPagadorChange={(pagador) =>
                            updatePagador(field.comprovanteId!, pagador)
                          }
                          externalErrors={errors}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Seção: Valor da Venda */}
              {fieldSections.valorVenda.length > 0 && (
                <div className="mb-8">
                  <div className="flex items-center mb-4">
                    <div className="bg-green-100 p-2 rounded-lg mr-3">
                      <svg
                        className="w-5 h-5 text-green-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"
                        />
                      </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-800">
                      Valor da Venda e Lucros
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-6 border-b border-gray-200">
                    {fieldSections.valorVenda.map((field: FormField) => (
                      <div key={field.key}>
                        <div className="flex flex-col gap-1">
                          <Label
                            htmlFor={field.key}
                            className="text-sm font-medium"
                          >
                            {field.label}
                            {field.required && (
                              <span className="text-red-500 ml-1">*</span>
                            )}
                          </Label>
                          <Input
                            type={field.type}
                            id={field.key}
                            placeholder={field.placeholder}
                            value={(() => {
                              const value =
                                formData[field.key as keyof Cliente];
                              if (field.special === "currency") {
                                return formatCurrencyInput(
                                  ((value as number) || 0).toString()
                                );
                              }
                              return value?.toString() || "";
                            })()}
                            onChange={(e) => {
                              const inputValue = e.target.value;
                              if (field.special === "currency") {
                                const formatted =
                                  formatCurrencyInput(inputValue);
                                const unformatted =
                                  unformatCurrencyAsInteger(formatted);
                                updateFormData(
                                  field.key,
                                  parseInt(unformatted) || 0
                                );
                              } else {
                                updateFormData(field.key, inputValue);
                              }
                            }}
                            onFocus={(e) => {
                              e.target.select();
                            }}
                            className={
                              errors[field.key] ? "border-red-500" : ""
                            }
                            disabled={
                              isFinanceiro &&
                              restrictedFields.includes(field.key)
                            }
                          />
                          {errors[field.key] && (
                            <span className="text-red-500 text-xs">
                              {errors[field.key]}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Seção de Resultados Calculados */}
              {
                <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                  <h3 className="text-lg font-semibold mb-4 text-center">
                    Resultados Calculados
                  </h3>
                  {isFinanceiro ? (
                    <div className="flex justify-center">
                      <div className="bg-white p-3 rounded border text-center">
                        <label className="text-sm font-medium text-gray-600">
                          Custo Total
                        </label>
                        <div className="text-lg font-semibold text-red-600">
                          {(() => {
                            const { custoTotal } = calculateTotals();
                            return new Intl.NumberFormat("pt-BR", {
                              style: "currency",
                              currency: "BRL",
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            }).format(custoTotal);
                          })()}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap justify-center gap-4 max-w-4xl mx-auto">
                      <div className="bg-white p-3 rounded border text-center min-w-[150px]">
                        <label className="text-sm font-medium text-gray-600">
                          Custo Total
                        </label>
                        <div className="text-lg font-semibold text-red-600">
                          {(() => {
                            const { custoTotal } = calculateTotals();
                            return new Intl.NumberFormat("pt-BR", {
                              style: "currency",
                              currency: "BRL",
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            }).format(custoTotal);
                          })()}
                        </div>
                      </div>

                      <div className="bg-white p-3 rounded border text-center min-w-[150px]">
                        <label className="text-sm font-medium text-gray-600">
                          Valor de Venda
                        </label>
                        <div className="text-lg font-semibold text-blue-600">
                          {(() => {
                            const valorVenda =
                              parseFloat(
                                formData.valorVenda?.toString() || "0"
                              ) / 100 || 0;
                            return new Intl.NumberFormat("pt-BR", {
                              style: "currency",
                              currency: "BRL",
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            }).format(valorVenda);
                          })()}
                        </div>
                      </div>

                      <div className="bg-white p-3 rounded border text-center min-w-[150px]">
                        <label className="text-sm font-medium text-gray-600">
                          Lucro em Valor
                        </label>
                        <div className="text-lg font-semibold text-purple-600">
                          {(() => {
                            const { lucroValor } = calculateTotals();
                            return new Intl.NumberFormat("pt-BR", {
                              style: "currency",
                              currency: "BRL",
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            }).format(lucroValor);
                          })()}
                        </div>
                      </div>

                      <div className="bg-white p-3 rounded border text-center min-w-[150px]">
                        <label className="text-sm font-medium text-gray-600">
                          Margem de Lucro
                        </label>
                        <div className="text-lg font-semibold text-indigo-600">
                          {(() => {
                            const { custoTotal, lucroValor } =
                              calculateTotals();

                            if (custoTotal === 0) return "0,00%";

                            const percentualLucro =
                              (lucroValor * 100) / custoTotal;
                            return new Intl.NumberFormat("pt-BR", {
                              style: "percent",
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            }).format(percentualLucro / 100);
                          })()}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              }

              {errors.submit && (
                <div className="mt-4 p-3 bg-red-100 border border-red-400 rounded text-red-700">
                  {errors.submit}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between gap-3 p-6 border-t bg-gray-50 rounded-b-lg">
              {/* Informação sobre erros */}
              <div className="flex-1">
                {hasErrors && (
                  <span className="text-red-600 text-sm font-medium">
                    {Object.keys(errors).length === 1
                      ? "1 campo incorreto encontrado"
                      : `${
                          Object.keys(errors).length
                        } campos incorretos encontrados`}
                  </span>
                )}
              </div>

              {/* Botões */}
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onClose()}
                  disabled={isLoading}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="min-w-[100px]"
                >
                  Atualizar
                </Button>
              </div>
            </div>
          </form>
        )}
      </div>

      {/* Alert */}
      <Alert
        type={alert.type}
        message={alert.message}
        isVisible={alert.isVisible}
        onClose={hideAlert}
      />
    </div>
  );
}
