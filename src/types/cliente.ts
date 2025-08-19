export interface CampoCustomizado {
  id: string;
  nome: string;
  valor: number;
  pagador: "imobiliaria" | "construtora" | "corretor" | "cliente" | "";
  categoria: 'processo' | 'venda';
}

export interface Cliente {
  // Dados pessoais
  id: string;
  nome: string;
  cpf: string;
  telefone: string;
  construtora: string;

  // Dados de controle
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  updatedBy: string;

  // Dados de custos
  agua: number;
  cartaoCredito: number;
  chequeEspecial: number;
  condominio: number;
  iptu: number;
  matricula: number;
  prestacaoHabitacional: number;
  procuracao: number;
  saldoDevedorCaixa: number;
  saldoDevedorConstrutora: number;
  comissaoImobiliaria: number;
  itbi: number;
  taxaVista: number;
  taxaCaixa: number;
  registroImoveis: number;
  rcpm: number;
  custoTotal: number;

  // Campos customizados
  camposCustomizados?: CampoCustomizado[];

  // Pagadores individuais para cada custo (incluindo campos customizados)
  pagadores?: {
    agua?: "imobiliaria" | "construtora" | "corretor" | "cliente";
    cartaoCredito?: "imobiliaria" | "construtora" | "corretor" | "cliente";
    chequeEspecial?: "imobiliaria" | "construtora" | "corretor" | "cliente";
    condominio?: "imobiliaria" | "construtora" | "corretor" | "cliente";
    iptu?: "imobiliaria" | "construtora" | "corretor" | "cliente";
    matricula?: "imobiliaria" | "construtora" | "corretor" | "cliente";
    prestacaoHabitacional?: "imobiliaria" | "construtora" | "corretor" | "cliente";
    procuracao?: "imobiliaria" | "construtora" | "corretor" | "cliente";
    saldoDevedorCaixa?: "imobiliaria" | "construtora" | "corretor" | "cliente";
    saldoDevedorConstrutora?: "imobiliaria" | "construtora" | "corretor" | "cliente";
    comissaoImobiliaria?: "imobiliaria" | "construtora" | "corretor" | "cliente";
    itbi?: "imobiliaria" | "construtora" | "corretor" | "cliente";
    taxaVista?: "imobiliaria" | "construtora" | "corretor" | "cliente";
    taxaCaixa?: "imobiliaria" | "construtora" | "corretor" | "cliente";
    registroImoveis?: "imobiliaria" | "construtora" | "corretor" | "cliente";
    rcpm?: "imobiliaria" | "construtora" | "corretor" | "cliente";
    // Pagadores para campos customizados
    [key: string]: "imobiliaria" | "construtora" | "corretor" | "cliente" | undefined;
  };

  // Dados de ganhos
  // lucroPercentualDesejado: number;  // Campos de lucro comentados para uso futuro
  // lucroValorDesejado: number;
  // precoVenda: number;
  
  // Novos campos de venda
  valorVenda: number;
  lucroValor: number; // Valor Final substituído por Lucro em Valor (valorVenda - custoTotal)

  // URLs dos comprovantes no Storage (incluindo campos customizados)
  comprovantes?: {
    agua?: string;
    cartaoCredito?: string;
    chequeEspecial?: string;
    condominio?: string;
    iptu?: string;
    matricula?: string;
    prestacaoHabitacional?: string;
    procuracao?: string;
    saldoDevedorCaixa?: string;
    saldoDevedorConstrutora?: string;
    comissaoImobiliaria?: string;
    itbi?: string;
    taxaVista?: string;
    taxaCaixa?: string;
    registroImoveis?: string;
    rcpm?: string;
    // Comprovantes para campos customizados
    [key: string]: string | undefined;
  };
}

export interface ComprovanteInfo {
  url: string;
  fileName: string;
  uploadedAt: Date;
  size: number;
  type: string;
}