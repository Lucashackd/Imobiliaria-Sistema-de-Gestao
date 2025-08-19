// Exportações principais do módulo Excel
export { ExcelGenerator } from './ExcelGenerator';
export type { ExcelGeneratorProps, ExcelDownloadOptions, ExcelDataRow } from './types';

// Utilitários auxiliares
export { 
  formatCurrency, 
  formatCPF, 
  formatPhone, 
  generateExcelFileName
} from './utils';
