import type { Cliente } from '../../types/cliente';
import type { User } from '../../types/auth';

export interface ExcelGeneratorProps {
  clientes: Cliente[];
  fileName?: string;
  user: User;
}

export interface ExcelDownloadOptions {
  fileName?: string;
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

export interface ExcelDataRow {
  Nome: string;
  CPF: string;
  Telefone: string;
  Construtora: string;
  'Água': string;
  'Cartão de Crédito': string;
  'Cheque Especial': string;
  'Condomínio': string;
  'IPTU': string;
  'Matrícula': string;
  'Prestação Habitacional': string;
  'Procuração': string;
  'Saldo Devedor Caixa'?: string;  // Opcional para usuários financeiros
  'Saldo Devedor Construtora'?: string;  // Opcional para usuários financeiros
  'Comissão Imobiliária': string;
  'ITBI': string;
  'Taxa à Vista': string;
  'Taxa Caixa': string;
  'Registro de Imóveis': string;
  'RCPM': string;
  'Custo Total': string;
  'Custos Imobiliária': string;
  'Custos Construtora': string;
  'Custos Corretor': string;
  'Custos Cliente': string;
  'Lucro % Desejado'?: string;  // Opcional para usuários financeiros
  'Lucro Valor Desejado'?: string;  // Opcional para usuários financeiros
  'Lucro Valor'?: string;  // Opcional para usuários financeiros
  'Preço de Venda'?: string;  // Opcional para usuários financeiros
  // Permite campos customizados dinâmicos
  [key: string]: string | undefined;
}
