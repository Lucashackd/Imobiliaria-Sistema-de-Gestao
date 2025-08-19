import type { Cliente } from "../../types/cliente";
import type { User } from "../../types/auth";

export interface ClienteHistoricoPDF {
  id?: string;
  [key: string]: unknown;
  createdBy: string;
  updatedAt: Date;
  createdAt?: Date;
  isInitialRecord?: boolean;
}

export interface PDFGeneratorProps {
  isIndividual: boolean;
  clientes: Cliente[];
  user: User;
  historico?: ClienteHistoricoPDF[]; // Opcional, só para individual
}

export interface PDFHeaderProps {
  reportType: string;
  user: User;
}

export interface ExecutiveSummaryProps {
  clientes: Cliente[];
  user: User;
}

export interface ClientDetailsProps {
  cliente: Cliente;
  index: number;
  user: User;
}

export interface CostItemData {
  label: string;
  value: string;
}

export interface CustosPorPagador {
  imobiliaria: number;
  construtora: number;
  corretor: number;
  cliente: number;
  naoInformado: number;
}

export interface PDFDownloadOptions {
  fileName?: string;
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}
