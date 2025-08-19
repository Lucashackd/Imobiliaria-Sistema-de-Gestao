import {
  ArrowLeft,
  Edit,
  FileDown,
  Trash,
  Calendar,
  DollarSign,
  User,
  UserCheck,
  Clock,
  ChevronDown,
  ChevronUp,
  FileText,
  Download,
  Building2,
} from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { Button } from "../ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../ui/alert-dialog";
import { Alert } from "../ui/alert";
import type { Cliente } from "@/types/cliente";
import { useClientes } from "@/contexts/cliente-context";
import { useAuth } from "@/contexts/auth-context";
import { formatCPF, formatPhone } from "@/lib/formatters";
import { PDFGenerator } from "../../lib/pdf";
import { EditClienteModal } from "../Forms/edit-cliente-modal";
import { clienteService } from "@/services/firebase-clientes";
import {
  calculatePagadorSummary,
  getPagadorLabel,
} from "@/utils/pagador-utils";

// Interface para o histórico do cliente
interface ClienteHistorico {
  id?: string;
  [key: string]: unknown;
  createdBy: string;
  updatedAt: Date;
  createdAt?: Date;
  isInitialRecord?: boolean; // Flag para identificar o registro inicial
}

interface ClienteDetailsProps {
  cliente: Cliente;
  onBack: () => void;
  onClienteUpdated?: (clienteAtualizado: Cliente) => void;
}

export function ClienteDetails({
  cliente,
  onBack,
  onClienteUpdated,
}: ClienteDetailsProps) {
  const { excluirCliente, refreshClientes } = useClientes();
  const { user } = useAuth();

  // Estados para edição e alertas
  const [editingCliente, setEditingCliente] = useState<Cliente | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [alert, setAlert] = useState<{
    type: "success" | "error";
    message: string;
    isVisible: boolean;
  }>({
    type: "success",
    message: "",
    isVisible: false,
  });

  // Estados para o histórico
  const [historico, setHistorico] = useState<ClienteHistorico[]>([]);
  const [loadingHistorico, setLoadingHistorico] = useState(false);
  const [expandedHistorico, setExpandedHistorico] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Função para carregar histórico do cliente
  const loadHistorico = useCallback(async () => {
    setLoadingHistorico(true);
    try {
      const historicoData = await clienteService.getClienteHistorico(
        cliente.id
      );
      setHistorico(historicoData);
    } catch (error) {
      console.error("Erro ao carregar histórico:", error);
      showAlert("error", "Erro ao carregar histórico do cliente");
    } finally {
      setLoadingHistorico(false);
    }
  }, [cliente.id]);

  // Carregar histórico do cliente quando o componente monta ou o ID muda
  useEffect(() => {
    loadHistorico();
  }, [loadHistorico]);

  // Recarregar histórico quando os dados do cliente mudam (após edição)
  useEffect(() => {
    if (cliente.updatedAt) {
      loadHistorico();
    }
  }, [cliente.updatedAt, loadHistorico]);

  // Função para expandir/contrair item do histórico
  const toggleHistoricoExpansion = (id: string) => {
    setExpandedHistorico((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Função para formatar dados do histórico com comparação
  const formatHistoricoData = (
    data: ClienteHistorico,
    previousData?: ClienteHistorico | Cliente
  ) => {
    const excludedFields = [
      "id",
      "createdAt",
      "updatedAt",
      "createdBy",
      "isInitialRecord",
    ];

    // Se o usuário for financeiro, excluir campos de saldo devedor e valores de venda
    if (user?.role === "financeiro") {
      excludedFields.push(
        "saldoDevedorCaixa",
        "saldoDevedorConstrutora",
        "valorVenda",
        "lucroValor" // Valor Final substituído por Lucro em Valor
        // "lucroPercentualDesejado",  // Campos de lucro comentados para uso futuro
        // "lucroValorDesejado",
        // "precoVenda"
      );
    }

    return Object.entries(data)
      .filter(([key]) => !excludedFields.includes(key))
      .filter(([, value]) => value !== undefined && value !== null)
      .map(([key, value]) => {
        const previousValue = previousData?.[key as keyof typeof previousData];
        return { key, value, previousValue };
      });
  };

  // Função para formatar nome do campo
  const formatFieldName = (fieldName: string): string => {
    const fieldMap: { [key: string]: string } = {
      nome: "Nome",
      cpf: "CPF",
      telefone: "Telefone",
      construtora: "Construtora",
      agua: "Água",
      cartaoCredito: "Cartão de Crédito",
      chequeEspecial: "Cheque Especial",
      condominio: "Condomínio",
      iptu: "IPTU",
      matricula: "Matrícula",
      prestacaoHabitacional: "Prestação Habitacional",
      procuracao: "Procuração",
      saldoDevedorCaixa: "Saldo Devedor Caixa",
      saldoDevedorConstrutora: "Saldo Devedor Construtora",
      diverso1: "Diversos 1",
      diverso2: "Diversos 2",
      diverso3: "Diversos 3",
      comissaoImobiliaria: "Comissão Imobiliária",
      itbi: "ITBI",
      taxaVista: "Taxa à Vista",
      taxaCaixa: "Taxa Caixa",
      registroImoveis: "Registro de Imóveis",
      rcpm: "RCPM",
      diverso4: "Diversos 4",
      diverso5: "Diversos 5",
      diverso6: "Diversos 6",
      pagador: "Pagador",
      pagadores: "Pagadores",
      custoTotal: "Custo Total",
      lucroPercentualDesejado: "Percentual de Lucro Desejado",
      lucroValorDesejado: "Valor de Lucro Desejado",
      precoVenda: "Preço de Venda",
      valorVenda: "Valor de Venda",
      lucroValor: "Lucro em Valor", // Valor Final substituído por Lucro em Valor
      comprovantes: "Comprovantes",
      camposCustomizados: "Campos Customizados",
    };

    // Verificar se é um campo customizado pelo ID
    const campoCustomizado = cliente.camposCustomizados?.find(
      (campo) => campo.id === fieldName
    );
    if (campoCustomizado) {
      return `${campoCustomizado.nome} (${
        campoCustomizado.categoria === "processo" ? "Processo" : "Venda"
      })`;
    }

    return (
      fieldMap[fieldName] ||
      fieldName.charAt(0).toUpperCase() + fieldName.slice(1)
    );
  };

  // Função para formatar valor do campo
  const formatFieldValue = (value: unknown, fieldName: string): string => {
    if (value === null || value === undefined) return "N/A";

    // Tratar campos customizados (array de objetos)
    if (fieldName === "camposCustomizados" && Array.isArray(value)) {
      const campos = value as Array<{
        id: string;
        nome: string;
        categoria: string;
        valor: number;
      }>;
      if (campos.length === 0) return "Nenhum campo customizado";

      return campos
        .map(
          (campo) =>
            `${campo.nome} (${
              campo.categoria === "processo" ? "Processo" : "Venda"
            }): ${formatCurrency(campo.valor)}`
        )
        .join(", ");
    }

    // Campos monetários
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
      "diverso1",
      "diverso2",
      "diverso3",
      "comissaoImobiliaria",
      "itbi",
      "taxaVista",
      "taxaCaixa",
      "registroImoveis",
      "rcpm",
      "diverso4",
      "diverso5",
      "diverso6",
      "custoTotal",
      "valorVenda",
      "lucroValor", // Valor Final substituído por Lucro em Valor
      // "lucroValorDesejado",  // Campos de lucro comentados para uso futuro
      // "precoVenda",
    ];

    if (monetaryFields.includes(fieldName) && typeof value === "number") {
      return formatCurrency(value);
    }

    if (fieldName === "cpf" && typeof value === "string") {
      return formatCPF(value);
    }

    if (fieldName === "telefone" && typeof value === "string") {
      return formatPhone(value);
    }

    if (fieldName === "comprovantes" && typeof value === "object") {
      const comprovantes = value as Record<string, string>;
      return `${Object.keys(comprovantes).length} arquivo(s)`;
    }

    if (
      fieldName === "pagadores" &&
      typeof value === "object" &&
      value !== null
    ) {
      const pagadores = value as Record<string, string>;
      const pagadorMap: { [key: string]: string } = {
        imobiliaria: "Imobiliária",
        construtora: "Construtora",
        corretor: "Corretor",
        cliente: "Cliente",
      };

      const pagadoresFormatados = Object.entries(pagadores)
        .filter(([, pagador]) => pagador && pagador.trim() !== "")
        .map(([campo, pagador]) => {
          const pagadorFormatado = pagadorMap[pagador] || pagador;
          // Verificar se o campo é customizado para mostrar o nome correto
          const campoCustomizado = cliente.camposCustomizados?.find(
            (c) => c.id === campo
          );
          const nomeCampo = campoCustomizado
            ? `${campoCustomizado.nome} (${
                campoCustomizado.categoria === "processo" ? "Processo" : "Venda"
              })`
            : formatFieldName(campo);
          return `${nomeCampo}: ${pagadorFormatado}`;
        });

      return pagadoresFormatados.length > 0
        ? pagadoresFormatados.join(", ")
        : "Nenhum pagador definido";
    }

    if (fieldName === "pagador" && typeof value === "string") {
      const pagadorMap: { [key: string]: string } = {
        imobiliaria: "Imobiliária",
        construtora: "Construtora",
        corretor: "Corretor",
        cliente: "Cliente",
      };
      return pagadorMap[value] || value;
    }

    return String(value);
  };

  // Função para mostrar alertas
  const showAlert = (type: "success" | "error", message: string) => {
    setAlert({ type, message, isVisible: true });
  };

  // Função para esconder alertas
  const hideAlert = () => {
    setAlert((prev) => ({ ...prev, isVisible: false }));
  };

  // Função para excluir cliente
  const handleExcluir = async () => {
    try {
      setIsLoading(true);
      const success = await excluirCliente(cliente.id);
      if (success) {
        showAlert("success", "Cliente excluído com sucesso!");
        setTimeout(() => onBack(), 1000); // Volta para a lista após 1.5s
      } else {
        showAlert("error", "Erro ao excluir cliente. Tente novamente.");
      }
    } catch (error) {
      console.error("Erro ao excluir cliente:", error);
      showAlert("error", "Erro inesperado ao excluir cliente.");
    } finally {
      setIsLoading(false);
    }
  };

  // Função para editar cliente
  const handleEditClick = () => {
    setEditingCliente(cliente);
    setIsEditModalOpen(true);
  };

  // Função para fechar modal de edição
  const handleCloseEditModal = async (clienteAtualizado?: Cliente) => {
    setIsEditModalOpen(false);
    setEditingCliente(null);

    // Se o cliente foi atualizado, recarregar os dados
    if (clienteAtualizado) {
      try {
        // Recarregar a lista de clientes no contexto
        await refreshClientes();

        // Recarregar o histórico para mostrar as novas alterações
        await loadHistorico();

        // Notificar o componente pai sobre a atualização
        if (onClienteUpdated) {
          onClienteUpdated(clienteAtualizado);
        }

        showAlert("success", "Cliente atualizado com sucesso!");
      } catch (error) {
        console.error("Erro ao recarregar dados:", error);
        showAlert("error", "Erro ao recarregar dados do cliente");
      }
    }
  };

  // Função para gerar relatório individual
  const handleIndividualReportClick = async () => {
    if (!user) {
      showAlert("error", "Usuário não autenticado");
      return;
    }

    try {
      await PDFGenerator.generateIndividualReport(cliente, user, historico);
      showAlert("success", "Relatório individual gerado com sucesso!");
    } catch (error) {
      console.error("Erro ao gerar relatório individual:", error);
      showAlert("error", "Erro ao gerar relatório individual");
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  return (
    <>
      {isLoading ? (
        <div className="flex-1 flex items-center justify-center h-dvh w-full">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <h3 className="text-lg font-semibold text-gray-700 mb-2">
              {isLoading && "Excluindo cliente"}
            </h3>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Header com botão voltar */}
          <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" onClick={onBack}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold">{cliente.nome}</h1>
              <p className="text-muted-foreground">Detalhes do cliente</p>
            </div>
          </div>
          {/* Ações principais */}
          <div className="flex gap-2 flex-wrap">
            <Button
              className="flex items-center gap-2"
              onClick={handleIndividualReportClick}
              variant={"outline"}
            >
              <FileDown className="h-4 w-4" />
              Baixar Relatório
            </Button>

            <Button
              variant="outline"
              className="flex items-center gap-2"
              onClick={handleEditClick}
            >
              <Edit className="h-4 w-4" />
              Editar Cliente
            </Button>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="outline"
                  className="flex items-center gap-2 text-red-600 hover:bg-red-600 hover:text-white"
                >
                  <Trash className="h-4 w-4" />
                  Excluir Cliente
                </Button>
              </AlertDialogTrigger>

              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Excluir Cliente</AlertDialogTitle>
                  <AlertDialogDescription>
                    Tem certeza que deseja excluir o cliente{" "}
                    <strong>{cliente.nome}</strong>? Esta ação não pode ser
                    desfeita e todos os dados relacionados serão perdidos.
                  </AlertDialogDescription>
                </AlertDialogHeader>

                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleExcluir}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    Excluir
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
          {/* Grid de Informações - Pessoais e Controle */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {/* Informações pessoais */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Informações Pessoais
                </CardTitle>
                <CardDescription>Dados cadastrais do cliente</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">
                      Nome
                    </p>
                    <p className="text-base font-semibold">{cliente.nome}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">
                      CPF
                    </p>
                    <p className="text-base font-semibold">
                      {formatCPF(cliente.cpf)}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">
                      Telefone
                    </p>
                    <p className="text-base font-semibold">
                      {formatPhone(cliente.telefone)}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">
                      Construtora
                    </p>
                    <p className="text-base font-semibold">
                      {cliente.construtora}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Informações de controle */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserCheck className="h-5 w-5" />
                  Informações de Controle
                </CardTitle>
                <CardDescription>
                  Histórico de criação e atualização
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Criação */}
                <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg border-l-4 border-green-500">
                  <div className="flex-shrink-0 mt-0.5">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <User className="h-4 w-4 text-green-600" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-green-800">
                        Cliente criado
                      </p>
                      <Clock className="h-3 w-3 text-green-600" />
                    </div>
                    <p className="text-sm text-green-700 font-medium">
                      {cliente.createdBy}
                    </p>
                    <p className="text-xs text-green-600">
                      {formatDate(cliente.createdAt)}
                    </p>
                  </div>
                </div>

                {/* Informações de atualização - usar dados do histórico */}
                {(() => {
                  const ultimaAtualizacao = historico.find(
                    (h) => !h.isInitialRecord
                  );

                  if (ultimaAtualizacao) {
                    return (
                      <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                        <div className="flex-shrink-0 mt-0.5">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <Edit className="h-4 w-4 text-blue-600" />
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium text-blue-800">
                              Última atualização
                            </p>
                            <Clock className="h-3 w-3 text-blue-600" />
                          </div>
                          <p className="text-sm text-blue-700 font-medium">
                            {ultimaAtualizacao.createdBy}
                          </p>
                          <p className="text-xs text-blue-600">
                            {formatDate(
                              ultimaAtualizacao.createdAt || new Date()
                            )}
                          </p>
                        </div>
                      </div>
                    );
                  } else {
                    return (
                      <div className="flex items-center justify-center p-4 text-muted-foreground">
                        <div className="text-center">
                          <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
                          <p className="text-sm">
                            Nenhuma atualização realizada
                          </p>
                        </div>
                      </div>
                    );
                  }
                })()}
              </CardContent>
            </Card>
          </div>
          {/* Resumo financeiro */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Resumo Financeiro
              </CardTitle>
            </CardHeader>
            <CardContent>
              {user?.role === "financeiro" ? (
                // Layout para usuário financeiro - item único ocupa toda a largura
                <div className="flex justify-center">
                  <div className="text-center p-6 bg-red-50 rounded-lg w-full">
                    <p className="text-lg text-muted-foreground mb-2">
                      Custo Total
                    </p>
                    <p className="text-4xl font-bold text-red-600">
                      {formatCurrency(cliente.custoTotal)}
                    </p>
                  </div>
                </div>
              ) : (
                // Layout para usuários não financeiros - grid com 4 itens
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 gap-6">
                  <div className="text-center p-4 bg-red-50 rounded-lg">
                    <p className="text-sm text-muted-foreground">Custo Total</p>
                    <p className="text-2xl font-bold text-red-600">
                      {formatCurrency(cliente.custoTotal)}
                    </p>
                  </div>
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <p className="text-sm text-muted-foreground">
                      Valor de Venda
                    </p>
                    <p className="text-2xl font-bold text-blue-600">
                      {formatCurrency(cliente.valorVenda)}
                    </p>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <p className="text-sm text-muted-foreground">
                      Lucro em Valor
                    </p>
                    <p className="text-2xl font-bold text-green-600">
                      {formatCurrency(cliente.lucroValor)}
                    </p>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <p className="text-sm text-muted-foreground">
                      Margem de Lucro
                    </p>
                    <p className="text-2xl font-bold text-purple-600">
                      {(() => {
                        const custoTotal = cliente.custoTotal || 0;
                        const lucroValor = cliente.lucroValor || 0;

                        if (custoTotal === 0) return "0,00%";

                        const percentualLucro = (lucroValor * 100) / custoTotal;
                        return new Intl.NumberFormat("pt-BR", {
                          style: "percent",
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        }).format(percentualLucro / 100);
                      })()}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Resumo dos Pagadores */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Resumo dos Pagadores
              </CardTitle>
              <CardDescription>
                Divisão de custos por responsável pelo pagamento
              </CardDescription>
            </CardHeader>
            <CardContent>
              {(() => {
                const pagadorSummary = calculatePagadorSummary(cliente);
                const hasAnyPayment = Object.values(pagadorSummary.totals).some(
                  (total) => total > 0
                );

                if (!hasAnyPayment) {
                  return (
                    <div className="text-center p-4 bg-gray-50 rounded-lg">
                      <p className="text-sm text-muted-foreground">
                        Nenhum pagador definido para os custos
                      </p>
                    </div>
                  );
                }

                return (
                  <div className="space-y-4">
                    {Object.entries(pagadorSummary.totals).map(
                      ([pagador, total]) => {
                        if (total === 0) return null;

                        return (
                          <div key={pagador} className="border rounded-lg p-4">
                            <div className="flex justify-between items-center mb-2">
                              <h4 className="font-semibold text-lg">
                                {getPagadorLabel(pagador)}
                              </h4>
                              <span className="text-xl font-bold text-green-600">
                                {formatCurrency(total)}
                              </span>
                            </div>

                            <div className="space-y-1">
                              {Object.entries(
                                pagadorSummary.details[
                                  pagador as keyof typeof pagadorSummary.details
                                ]
                              ).map(([field, info]) => (
                                <div
                                  key={field}
                                  className="flex justify-between text-sm"
                                >
                                  <span className="text-muted-foreground">
                                    {info.label}
                                  </span>
                                  <span>{formatCurrency(info.value)}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      }
                    )}
                  </div>
                );
              })()}
            </CardContent>
          </Card>
          {/* Detalhamento de custos */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Custos do Processo */}
            <Card>
              <CardHeader>
                <CardTitle>Custos do Processo</CardTitle>
                <CardDescription>
                  Custos relacionados ao processo de aquisição
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span>Água</span>
                  <span className="font-medium">
                    {formatCurrency(cliente.agua)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Cartão de Crédito</span>
                  <span className="font-medium">
                    {formatCurrency(cliente.cartaoCredito)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Cheque Especial</span>
                  <span className="font-medium">
                    {formatCurrency(cliente.chequeEspecial)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Condomínio</span>
                  <span className="font-medium">
                    {formatCurrency(cliente.condominio)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>IPTU</span>
                  <span className="font-medium">
                    {formatCurrency(cliente.iptu)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Matrícula</span>
                  <span className="font-medium">
                    {formatCurrency(cliente.matricula)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Prestação Habitacional</span>
                  <span className="font-medium">
                    {formatCurrency(cliente.prestacaoHabitacional)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Procuração</span>
                  <span className="font-medium">
                    {formatCurrency(cliente.procuracao)}
                  </span>
                </div>
                {/* Ocultar saldos devedores para usuários financeiros */}
                {user?.role !== "financeiro" && (
                  <>
                    <div className="flex justify-between">
                      <span>Saldo Devedor Caixa</span>
                      <span className="font-medium">
                        {formatCurrency(cliente.saldoDevedorCaixa)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Saldo Devedor Construtora</span>
                      <span className="font-medium">
                        {formatCurrency(cliente.saldoDevedorConstrutora)}
                      </span>
                    </div>
                  </>
                )}

                {/* Campos customizados de processo */}
                {cliente.camposCustomizados
                  ?.filter((campo) => campo.categoria === "processo")
                  .map((campo) => (
                    <div key={campo.id} className="flex justify-between">
                      <span>{campo.nome}</span>
                      <span className="font-medium">
                        {formatCurrency(campo.valor)}
                      </span>
                    </div>
                  ))}
              </CardContent>
            </Card>

            {/* Custos da Venda */}
            <Card>
              <CardHeader>
                <CardTitle>Custos da Venda</CardTitle>
                <CardDescription>
                  Custos relacionados à venda do imóvel
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span>Comissão Imobiliária</span>
                  <span className="font-medium">
                    {formatCurrency(cliente.comissaoImobiliaria)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>ITBI</span>
                  <span className="font-medium">
                    {formatCurrency(cliente.itbi)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Taxa à Vista</span>
                  <span className="font-medium">
                    {formatCurrency(cliente.taxaVista)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Taxa Caixa</span>
                  <span className="font-medium">
                    {formatCurrency(cliente.taxaCaixa)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Registro de Imóveis</span>
                  <span className="font-medium">
                    {formatCurrency(cliente.registroImoveis)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>RCPM</span>
                  <span className="font-medium">
                    {formatCurrency(cliente.rcpm)}
                  </span>
                </div>

                {/* Campos customizados de venda */}
                {cliente.camposCustomizados
                  ?.filter((campo) => campo.categoria === "venda")
                  .map((campo) => (
                    <div key={campo.id} className="flex justify-between">
                      <span>{campo.nome}</span>
                      <span className="font-medium">
                        {formatCurrency(campo.valor)}
                      </span>
                    </div>
                  ))}
              </CardContent>
            </Card>
          </div>
          {/* Comprovantes (se houver) */}
          {cliente.comprovantes &&
            Object.keys(cliente.comprovantes).length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Comprovantes</CardTitle>
                  <CardDescription>
                    Documentos anexados para este cliente
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Object.entries(cliente.comprovantes).map(([tipo, url]) => {
                      // Verificar se é um campo customizado
                      const campoCustomizado = cliente.camposCustomizados?.find(
                        (campo) => campo.id === tipo
                      );

                      // Se for campo customizado, usar o nome do campo, senão usar formatação padrão
                      const nomeExibicao = campoCustomizado
                        ? `${campoCustomizado.nome} (${
                            campoCustomizado.categoria === "processo"
                              ? "Processo"
                              : "Venda"
                          })`
                        : tipo.replace(/([A-Z])/g, " $1").trim();

                      return (
                        <div key={tipo} className="p-3 border rounded-lg">
                          <p className="font-medium capitalize">
                            {nomeExibicao}
                          </p>
                          <Button
                            variant="link"
                            className="p-0 h-auto text-blue-600"
                            onClick={() => window.open(url, "_blank")}
                          >
                            Ver documento
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}
          {/* Histórico Detalhado */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Histórico Completo
              </CardTitle>
              <CardDescription>
                Histórico detalhado de todas as alterações do cliente
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {loadingHistorico ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                  <span className="ml-2 text-muted-foreground">
                    Carregando histórico...
                  </span>
                </div>
              ) : (
                <>
                  {/* Histórico de atualizações - Mais recentes primeiro */}
                  {historico.length > 0 &&
                    historico
                      .filter((item) => !item.isInitialRecord) // Filtrar apenas atualizações
                      .map((item, index) => (
                        <div
                          key={item.id || index}
                          className="border rounded-lg overflow-hidden"
                        >
                          <div
                            className="flex items-center justify-between p-4 bg-blue-50 border-l-4 border-blue-500 cursor-pointer hover:bg-blue-100 transition-colors"
                            onClick={() =>
                              toggleHistoricoExpansion(
                                item.id || `update-${index}`
                              )
                            }
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                <Edit className="h-5 w-5 text-blue-600" />
                              </div>
                              <div>
                                <p className="font-medium text-blue-800">
                                  Atualização #
                                  {historico.filter((h) => !h.isInitialRecord)
                                    .length - index}
                                </p>
                                <div className="flex items-center gap-2 text-sm text-blue-600">
                                  <Calendar className="h-3 w-3" />
                                  {formatDate(item.updatedAt)}
                                  <span>•</span>
                                  <span>Por: {item.createdBy}</span>
                                </div>
                              </div>
                            </div>
                            {expandedHistorico.includes(
                              item.id || `update-${index}`
                            ) ? (
                              <ChevronUp className="h-5 w-5 text-blue-600" />
                            ) : (
                              <ChevronDown className="h-5 w-5 text-blue-600" />
                            )}
                          </div>

                          {expandedHistorico.includes(
                            item.id || `update-${index}`
                          ) && (
                            <div className="p-4 bg-white border-t">
                              <h4 className="font-medium mb-3 flex items-center gap-2">
                                <FileText className="h-4 w-4" />
                                Alterações Realizadas
                              </h4>
                              {(() => {
                                // Para comparação, precisamos do registro MAIS NOVO (próximo na timeline)
                                // Se for a atualização mais recente, comparar com valores atuais do cliente
                                const atualizacoesSemInicial = historico.filter(
                                  (h) => !h.isInitialRecord
                                );
                                const isUltimaAtualizacao = index === 0; // Index 0 é a mais recente

                                let nextData;
                                if (isUltimaAtualizacao) {
                                  // Se é a última atualização, comparar com valores atuais do cliente
                                  nextData = cliente;
                                } else {
                                  // Senão, comparar com a próxima atualização (index anterior)
                                  nextData = atualizacoesSemInicial[index - 1];
                                }

                                const historicoFormatado = formatHistoricoData(
                                  item,
                                  nextData
                                );

                                return historicoFormatado.length > 0 ? (
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                                    {historicoFormatado.map(
                                      ({ key, value, previousValue }) => (
                                        <div
                                          key={key}
                                          className="flex flex-col"
                                        >
                                          <span className="text-muted-foreground text-xs">
                                            {formatFieldName(key)}:
                                          </span>
                                          <div className="font-medium">
                                            {(() => {
                                              // Campos monetários para mostrar diferença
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
                                                "diverso1",
                                                "diverso2",
                                                "diverso3",
                                                "comissaoImobiliaria",
                                                "itbi",
                                                "taxaVista",
                                                "taxaCaixa",
                                                "registroImoveis",
                                                "rcpm",
                                                "diverso4",
                                                "diverso5",
                                                "diverso6",
                                                "custoTotal",
                                                "lucroValorDesejado",
                                                "lucroValor",
                                                "precoVenda",
                                                "lucroPercentualDesejado",
                                              ];

                                              if (
                                                monetaryFields.includes(key) &&
                                                previousValue !== undefined &&
                                                previousValue !== value &&
                                                typeof value === "number" &&
                                                typeof previousValue ===
                                                  "number"
                                              ) {
                                                if (
                                                  key ===
                                                  "lucroPercentualDesejado"
                                                ) {
                                                  return (
                                                    <span>
                                                      {value}% →{" "}
                                                      <span className="text-blue-600">
                                                        {previousValue}%
                                                      </span>
                                                    </span>
                                                  );
                                                } else {
                                                  return (
                                                    <span>
                                                      {formatCurrency(value)} →{" "}
                                                      <span className="text-blue-600">
                                                        {formatCurrency(
                                                          previousValue
                                                        )}
                                                      </span>
                                                    </span>
                                                  );
                                                }
                                              }

                                              // Para outros campos, mostrar apenas o valor atual
                                              return (
                                                <span>
                                                  {formatFieldValue(value, key)}
                                                </span>
                                              );
                                            })()}
                                          </div>
                                        </div>
                                      )
                                    )}
                                  </div>
                                ) : (
                                  <p className="text-sm text-muted-foreground">
                                    Nenhuma alteração específica registrada.
                                  </p>
                                );
                              })()}{" "}
                              {(() => {
                                if (
                                  !item.comprovantes ||
                                  typeof item.comprovantes !== "object"
                                )
                                  return null;
                                const comprovantesObj =
                                  item.comprovantes as Record<string, unknown>;
                                if (Object.keys(comprovantesObj).length === 0)
                                  return null;

                                return (
                                  <div className="mt-4">
                                    <h5 className="font-medium mb-2 text-sm">
                                      Comprovantes Modificados:
                                    </h5>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                      {Object.entries(comprovantesObj).map(
                                        ([tipo, url]) => {
                                          // Verificar se é um campo customizado
                                          const campoCustomizado =
                                            cliente.camposCustomizados?.find(
                                              (campo) => campo.id === tipo
                                            );

                                          // Se for campo customizado, usar o nome do campo, senão usar formatação padrão
                                          const nomeExibicao = campoCustomizado
                                            ? `${campoCustomizado.nome} (${
                                                campoCustomizado.categoria ===
                                                "processo"
                                                  ? "Processo"
                                                  : "Venda"
                                              })`
                                            : tipo
                                                .replace(/([A-Z])/g, " $1")
                                                .trim();

                                          return (
                                            <div
                                              key={tipo}
                                              className="flex items-center justify-between p-2 bg-blue-50 rounded"
                                            >
                                              <div className="flex items-center gap-2">
                                                <span className="text-sm capitalize">
                                                  {nomeExibicao}
                                                </span>
                                                {String(url) === "NOVO" && (
                                                  <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                                                    Novo
                                                  </span>
                                                )}
                                              </div>
                                              {String(url) !== "NOVO" && (
                                                <Button
                                                  variant="ghost"
                                                  size="sm"
                                                  onClick={() =>
                                                    window.open(
                                                      String(url),
                                                      "_blank"
                                                    )
                                                  }
                                                  className="h-6 px-2 text-xs"
                                                >
                                                  <Download className="h-3 w-3 mr-1" />
                                                  Ver
                                                </Button>
                                              )}
                                              {String(url) === "NOVO" && (
                                                <span className="text-xs text-green-600 font-medium">
                                                  Adicionado
                                                </span>
                                              )}
                                            </div>
                                          );
                                        }
                                      )}
                                    </div>
                                  </div>
                                );
                              })()}
                            </div>
                          )}
                        </div>
                      ))}

                  {/* Mensagem quando não há atualizações */}
                  {historico.filter((h) => !h.isInitialRecord).length === 0 && (
                    <div className="text-center py-6 text-muted-foreground border rounded-lg bg-gray-50">
                      <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p className="font-medium">
                        Nenhuma atualização registrada
                      </p>
                      <p className="text-sm">
                        As alterações futuras aparecerão aqui acima
                      </p>
                    </div>
                  )}

                  {/* Criação do cliente - Sempre por último, usando dados do histórico inicial */}
                  {(() => {
                    const registroInicial = historico.find(
                      (h) => h.isInitialRecord
                    );

                    return (
                      <div className="border rounded-lg overflow-hidden">
                        <div
                          className="flex items-center justify-between p-4 bg-green-50 border-l-4 border-green-500 cursor-pointer hover:bg-green-100 transition-colors"
                          onClick={() => toggleHistoricoExpansion("creation")}
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                              <User className="h-5 w-5 text-green-600" />
                            </div>
                            <div>
                              <p className="font-medium text-green-800">
                                Cliente Criado
                              </p>
                              <div className="flex items-center gap-2 text-sm text-green-600">
                                <Calendar className="h-3 w-3" />
                                {formatDate(
                                  registroInicial?.updatedAt ||
                                    cliente.createdAt
                                )}
                                <span>•</span>
                                <span>
                                  Por:{" "}
                                  {registroInicial?.createdBy ||
                                    cliente.createdBy}
                                </span>
                              </div>
                            </div>
                          </div>
                          {expandedHistorico.includes("creation") ? (
                            <ChevronUp className="h-5 w-5 text-green-600" />
                          ) : (
                            <ChevronDown className="h-5 w-5 text-green-600" />
                          )}
                        </div>

                        {expandedHistorico.includes("creation") && (
                          <div className="p-4 bg-white border-t">
                            <h4 className="font-medium mb-3 flex items-center gap-2">
                              <FileText className="h-4 w-4" />
                              Dados Iniciais do Cliente
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">
                                  Nome:
                                </span>
                                <span className="font-medium">
                                  {String(
                                    registroInicial?.nome || cliente.nome
                                  )}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">
                                  CPF:
                                </span>
                                <span className="font-medium">
                                  {formatCPF(
                                    String(registroInicial?.cpf || cliente.cpf)
                                  )}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">
                                  Telefone:
                                </span>
                                <span className="font-medium">
                                  {formatPhone(
                                    String(
                                      registroInicial?.telefone ||
                                        cliente.telefone
                                    )
                                  )}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">
                                  Construtora:
                                </span>
                                <span className="font-medium">
                                  {String(
                                    registroInicial?.construtora ||
                                      cliente.construtora
                                  )}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">
                                  Custo Total:
                                </span>
                                <span className="font-medium">
                                  {formatCurrency(
                                    Number(
                                      registroInicial?.custoTotal ||
                                        cliente.custoTotal
                                    )
                                  )}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">
                                  Valor Final:
                                </span>
                                <span className="font-medium">
                                  {formatCurrency(
                                    Number(
                                      registroInicial?.lucroValor ||
                                        cliente.lucroValor
                                    )
                                  )}
                                </span>
                              </div>
                            </div>

                            {(() => {
                              const comprovantesIniciais =
                                (registroInicial?.comprovantes as Record<
                                  string,
                                  string
                                >) || cliente.comprovantes;

                              if (
                                !comprovantesIniciais ||
                                Object.keys(comprovantesIniciais).length === 0
                              ) {
                                return null;
                              }

                              return (
                                <div className="mt-4">
                                  <h5 className="font-medium mb-2 text-sm">
                                    Comprovantes Iniciais:
                                  </h5>
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                    {Object.entries(comprovantesIniciais).map(
                                      ([tipo, url]) => {
                                        // Verificar se é um campo customizado
                                        const campoCustomizado =
                                          cliente.camposCustomizados?.find(
                                            (campo) => campo.id === tipo
                                          );

                                        // Se for campo customizado, usar o nome do campo, senão usar formatação padrão
                                        const nomeExibicao = campoCustomizado
                                          ? `${campoCustomizado.nome} (${
                                              campoCustomizado.categoria ===
                                              "processo"
                                                ? "Processo"
                                                : "Venda"
                                            })`
                                          : tipo
                                              .replace(/([A-Z])/g, " $1")
                                              .trim();

                                        return (
                                          <div
                                            key={tipo}
                                            className="flex items-center justify-between p-2 bg-gray-50 rounded"
                                          >
                                            <span className="text-sm capitalize">
                                              {nomeExibicao}
                                            </span>
                                            <Button
                                              variant="ghost"
                                              size="sm"
                                              onClick={() =>
                                                window.open(url, "_blank")
                                              }
                                              className="h-6 px-2 text-xs"
                                            >
                                              <Download className="h-3 w-3 mr-1" />
                                              Ver
                                            </Button>
                                          </div>
                                        );
                                      }
                                    )}
                                  </div>
                                </div>
                              );
                            })()}
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </>
              )}
            </CardContent>
          </Card>
          {/* Modal de edição */}
          {editingCliente && (
            <EditClienteModal
              cliente={editingCliente}
              isOpen={isEditModalOpen}
              onClose={handleCloseEditModal}
            />
          )}
          {/* Alert */}
          <Alert
            type={alert.type}
            message={alert.message}
            isVisible={alert.isVisible}
            onClose={hideAlert}
          />
        </div>
      )}
    </>
  );
}
