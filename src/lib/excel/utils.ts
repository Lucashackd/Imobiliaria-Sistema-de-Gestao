import type { Cliente } from '../../types/cliente';
import { calculatePagadorSummary } from '../../utils/pagador-utils';
import type { ExcelDataRow } from './types';

/**
 * Formata um número como moeda brasileira
 */
export const formatCurrency = (value: number | string | null | undefined): string => {
  const numValue = typeof value === 'number' ? value : parseFloat(String(value || '0'));
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(numValue);
};

/**
 * Formata um número como percentual
 */
export const formatPercentage = (value: number | string | null | undefined): string => {
  const numValue = typeof value === 'number' ? value : parseFloat(String(value || '0'));
  return `${numValue.toFixed(2)}%`;
};

/**
 * Formata CPF para exibição
 */
export const formatCPF = (cpf: number | string): string => {
  const cpfStr = String(cpf).padStart(11, '0');
  return cpfStr.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
};

/**
 * Formata telefone para exibição
 */
export const formatPhone = (phone: string): string => {
  const cleaned = phone.replace(/\D/g, '');

  if (cleaned.length === 11) {
    return cleaned.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
  } else if (cleaned.length === 10) {
    return cleaned.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
  }

  return phone;
};

/**
 * Converte dados do cliente para formato Excel
 */
export const clienteToExcelRow = (cliente: Cliente, isFinanceiro: boolean = false): ExcelDataRow => {
  const pagadorSummary = calculatePagadorSummary(cliente);
  
  const baseData = {
    Nome: cliente.nome,
    CPF: formatCPF(cliente.cpf),
    Telefone: formatPhone(cliente.telefone),
    Construtora: cliente.construtora,
    'Água': formatCurrency(cliente.agua),
    'Cartão de Crédito': formatCurrency(cliente.cartaoCredito),
    'Cheque Especial': formatCurrency(cliente.chequeEspecial),
    'Condomínio': formatCurrency(cliente.condominio),
    'IPTU': formatCurrency(cliente.iptu),
    'Matrícula': formatCurrency(cliente.matricula),
    'Prestação Habitacional': formatCurrency(cliente.prestacaoHabitacional),
    'Procuração': formatCurrency(cliente.procuracao),
    'Comissão Imobiliária': formatCurrency(cliente.comissaoImobiliaria),
    'ITBI': formatCurrency(cliente.itbi),
    'Taxa à Vista': formatCurrency(cliente.taxaVista),
    'Taxa Caixa': formatCurrency(cliente.taxaCaixa),
    'Registro de Imóveis': formatCurrency(cliente.registroImoveis),
    'RCPM': formatCurrency(cliente.rcpm),
    'Custo Total': formatCurrency(cliente.custoTotal),
    'Custos Imobiliária': formatCurrency(pagadorSummary.totals.imobiliaria),
    'Custos Construtora': formatCurrency(pagadorSummary.totals.construtora),
    'Custos Corretor': formatCurrency(pagadorSummary.totals.corretor),
    'Custos Cliente': formatCurrency(pagadorSummary.totals.cliente),
  };

  // Campos que usuários financeiro não devem ver
  const restrictedFinanceiroFields = isFinanceiro ? {} : {
    'Saldo Devedor Caixa': formatCurrency(cliente.saldoDevedorCaixa),
    'Saldo Devedor Construtora': formatCurrency(cliente.saldoDevedorConstrutora),
    // Campos de lucro comentados - substituídos por valorVenda
    // 'Lucro % Desejado': formatPercentage(cliente.lucroPercentualDesejado),
    // 'Lucro Valor Desejado': formatCurrency(cliente.lucroValorDesejado),
    // 'Preço de Venda': formatCurrency(cliente.precoVenda),
    'Valor de Venda': formatCurrency(cliente.valorVenda),
    'Lucro em Valor': formatCurrency(cliente.lucroValor), // Valor Final substituído por Lucro em Valor
    'Margem de Lucro': (() => {
      const custoTotal = cliente.custoTotal || 0;
      const lucroValor = cliente.lucroValor || 0;
      
      if (custoTotal === 0) return "0,00%";
      
      const percentualLucro = (lucroValor * 100) / custoTotal;
      return new Intl.NumberFormat("pt-BR", {
        style: "percent",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(percentualLucro / 100);
    })(),
  };

  // Adicionar campos customizados dinamicamente
  const customFields: Record<string, string> = {};
  if (cliente.camposCustomizados) {
    cliente.camposCustomizados.forEach(campo => {
      customFields[`${campo.nome} (${campo.categoria})`] = formatCurrency(campo.valor || 0);
    });
  }

  return {
    ...baseData,
    ...restrictedFinanceiroFields,
    ...customFields,
  };
};

/**
 * Converte array de clientes para dados Excel
 */
export const clientesToExcelData = (clientes: Cliente[], isFinanceiro: boolean = false): ExcelDataRow[] => {
  return clientes.map(cliente => clienteToExcelRow(cliente, isFinanceiro));
};

/**
 * Gera nome do arquivo Excel baseado na data atual
 */
export const generateExcelFileName = (customName?: string): string => {
  if (customName) return customName;

  const now = new Date();
  const dateStr = now.toISOString().split('T')[0];
  return `relatorio-clientes-${dateStr}.xlsx`;
};
