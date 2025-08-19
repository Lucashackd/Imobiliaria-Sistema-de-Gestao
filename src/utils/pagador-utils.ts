import type { Cliente } from "@/types/cliente";

export interface PagadorTotals {
  imobiliaria: number;
  construtora: number;
  corretor: number;
  cliente: number;
}

export interface PagadorDetails {
  [key: string]: {
    label: string;
    value: number;
  };
}

export interface PagadorSummary {
  totals: PagadorTotals;
  details: {
    imobiliaria: PagadorDetails;
    construtora: PagadorDetails;
    corretor: PagadorDetails;
    cliente: PagadorDetails;
  };
}

// Mapeamento de campos para labels legíveis
const fieldLabels: Record<string, string> = {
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
  comissaoImobiliaria: "Comissão Imobiliária",
  itbi: "ITBI",
  taxaVista: "Taxa à Vista",
  taxaCaixa: "Taxa Caixa",
  registroImoveis: "Registro de Imóveis",
  rcpm: "RCPM",
};

// Campos fixos que têm custos
const costFields = [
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

export function calculatePagadorSummary(cliente: Cliente): PagadorSummary {
  const totals: PagadorTotals = {
    imobiliaria: 0,
    construtora: 0,
    corretor: 0,
    cliente: 0,
  };

  const details: PagadorSummary["details"] = {
    imobiliaria: {},
    construtora: {},
    corretor: {},
    cliente: {},
  };

  // Se não há pagadores definidos, retornar estrutura vazia
  if (!cliente.pagadores) {
    return { totals, details };
  }

  // Processar campos fixos
  costFields.forEach((field) => {
    const value = cliente[field as keyof Cliente] as number;
    const pagador = cliente.pagadores?.[field as keyof typeof cliente.pagadores];

    if (value > 0 && pagador && (pagador === "imobiliaria" || pagador === "construtora" || pagador === "corretor" || pagador === "cliente")) {
      totals[pagador] += value;
      
      details[pagador][field] = {
        label: fieldLabels[field] || field,
        value: value,
      };
    }
  });

  // Processar campos customizados
  if (cliente.camposCustomizados) {
    cliente.camposCustomizados.forEach((campo) => {
      const pagador = cliente.pagadores?.[campo.id];
      
      if (campo.valor > 0 && pagador && (pagador === "imobiliaria" || pagador === "construtora" || pagador === "corretor" || pagador === "cliente")) {
        totals[pagador] += campo.valor;
        
        details[pagador][campo.id] = {
          label: campo.nome,
          value: campo.valor,
        };
      }
    });
  }

  return { totals, details };
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export function getPagadorLabel(pagador: string): string {
  const labels: Record<string, string> = {
    imobiliaria: "Imobiliária",
    construtora: "Construtora",
    corretor: "Corretor",
    cliente: "Cliente",
  };
  return labels[pagador] || pagador;
}
