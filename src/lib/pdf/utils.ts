import type { Cliente } from "../../types/cliente";
import type { CustosPorPagador, CostItemData } from "./types";
import { calculatePagadorSummary } from "../../utils/pagador-utils";

// Função para formatar valores monetários
export const formatCurrency = (valor: number | undefined | null): string => {
  const safeValue = valor ?? 0;
  return safeValue.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
  });
};

// Função para formatar data
export const formatDate = (date: Date): string => {
  return date.toLocaleDateString("pt-BR");
};

// Função para gerar nome do arquivo
export const generateFileName = (isIndividual: boolean, cliente?: Cliente): string => {
  const timestamp = new Date().toISOString().split('T')[0].replace(/-/g, '');

  if (isIndividual && cliente) {
    const nomeFormatado = cliente.nome.replace(/\s+/g, '-').toLowerCase();
    return `relatorio-individual-${nomeFormatado}-${timestamp}.pdf`;
  }

  return `relatorio-geral-clientes-${timestamp}.pdf`;
};

// Função para calcular lucro percentual
export const calculateProfitPercentage = (lucroValor: number | undefined, custoTotal: number | undefined): number => {
  const safeLucro = lucroValor ?? 0;
  const safeCusto = custoTotal ?? 0;
  return safeCusto > 0 ? ((safeLucro / safeCusto) * 100) : 0;
};

// Função para mapear custos de processo
export const mapProcessCosts = (cliente: Cliente, isFinanceiro?: boolean): CostItemData[] => {
  const staticCosts = [
    { label: 'Matrícula:', value: formatCurrency(cliente.matricula || 0) },
    { label: 'Procuração:', value: formatCurrency(cliente.procuracao || 0) },
    { label: 'Cartão de Crédito:', value: formatCurrency(cliente.cartaoCredito || 0) },
    { label: 'Cheque Especial:', value: formatCurrency(cliente.chequeEspecial || 0) },
    { label: 'Prestação Habitacional:', value: formatCurrency(cliente.prestacaoHabitacional || 0) },
    ...(isFinanceiro ? [] : [
      { label: 'Saldo Devedor Caixa:', value: formatCurrency(cliente.saldoDevedorCaixa || 0) },
      { label: 'Saldo Devedor Construtora:', value: formatCurrency(cliente.saldoDevedorConstrutora || 0) },
    ]),
    { label: 'Condomínio:', value: formatCurrency(cliente.condominio || 0) },
    { label: 'Água:', value: formatCurrency(cliente.agua || 0) },
    { label: 'IPTU:', value: formatCurrency(cliente.iptu || 0) },
  ];

  // Adicionar campos customizados de processo
  const customCosts = (cliente.camposCustomizados || [])
    .filter(campo => campo.categoria === 'processo')
    .map(campo => ({
      label: `${campo.nome}:`,
      value: formatCurrency(campo.valor || 0)
    }));

  return [...staticCosts, ...customCosts];
};

// Função para mapear custos de venda
export const mapSaleCosts = (cliente: Cliente): CostItemData[] => {
  const staticCosts = [
    { label: 'Comissão Imobiliária:', value: formatCurrency(cliente.comissaoImobiliaria || 0) },
    { label: 'Taxa à Vista:', value: formatCurrency(cliente.taxaVista || 0) },
    { label: 'Taxa Caixa:', value: formatCurrency(cliente.taxaCaixa || 0) },
    { label: 'ITBI:', value: formatCurrency(cliente.itbi || 0) },
    { label: 'Registro de Imóveis:', value: formatCurrency(cliente.registroImoveis || 0) },
    { label: 'RCPM:', value: formatCurrency(cliente.rcpm || 0) },
  ];

  // Adicionar campos customizados de venda
  const customCosts = (cliente.camposCustomizados || [])
    .filter(campo => campo.categoria === 'venda')
    .map(campo => ({
      label: `${campo.nome}:`,
      value: formatCurrency(campo.valor || 0)
    }));

  return [...staticCosts, ...customCosts];
};

// Função para calcular totais do resumo executivo
export interface SummaryTotals {
  totalClientes: number;
  custosTotais: number;
  vendasTotais: number;
  lucroTotal: number;
}

export const calculateSummaryTotals = (clientes: Cliente[]): SummaryTotals => ({
  totalClientes: clientes.length,
  custosTotais: clientes.reduce((total, cliente) => total + (cliente.custoTotal || 0), 0),
  // Campos de lucro comentados - substituídos por valorVenda
  vendasTotais: clientes.reduce((total, cliente) => total + (cliente.valorVenda || 0), 0),
  lucroTotal: clientes.reduce((total, cliente) => total + (cliente.lucroValor || 0), 0), // Valor Final substituído por Lucro em Valor
  // vendasTotais: clientes.reduce((total, cliente) => total + (cliente.precoVenda || 0), 0),
});

export const calculateCostsByPayer = (clientes: Cliente[]): CustosPorPagador => {
  const custosPorPagador: CustosPorPagador = {
    imobiliaria: 0,
    construtora: 0,
    corretor: 0,
    cliente: 0,
    naoInformado: 0,
  };

  clientes.forEach(cliente => {
    // Usar a nova lógica de pagadores individuais
    const pagadorSummary = calculatePagadorSummary(cliente);
    
    custosPorPagador.imobiliaria += pagadorSummary.totals.imobiliaria;
    custosPorPagador.construtora += pagadorSummary.totals.construtora;
    custosPorPagador.corretor += pagadorSummary.totals.corretor;
    custosPorPagador.cliente += pagadorSummary.totals.cliente;
    
    // Calcular custos não informados (custos sem pagador selecionado)
    const totalComPagador = pagadorSummary.totals.imobiliaria + 
                           pagadorSummary.totals.construtora + 
                           pagadorSummary.totals.corretor + 
                           pagadorSummary.totals.cliente;
    const custoTotal = cliente.custoTotal || 0;
    custosPorPagador.naoInformado += Math.max(0, custoTotal - totalComPagador);
  });

  return custosPorPagador;
};
