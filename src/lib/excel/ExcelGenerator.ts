import * as XLSX from 'xlsx';
import { clientesToExcelData, generateExcelFileName } from './utils';
import type { ExcelGeneratorProps, ExcelDownloadOptions } from './types';

export class ExcelGenerator {
  /**
   * Gera e faz o download de um arquivo Excel
   */
  static async generateAndDownload(
    props: ExcelGeneratorProps,
    options?: ExcelDownloadOptions
  ): Promise<void> {
    try {
      const blob = await this.generateBlob(props);
      await this.downloadBlob(blob, props, options);
      
      options?.onSuccess?.();
    } catch (error) {
      const excelError = error instanceof Error ? error : new Error('Erro desconhecido ao gerar Excel');
      console.error('Erro ao gerar Excel:', excelError);
      options?.onError?.(excelError);
      throw excelError;
    }
  }

  /**
   * Gera apenas o blob do Excel sem fazer download
   */
  static async generateBlob(props: ExcelGeneratorProps): Promise<Blob> {
    const { clientes, user } = props;
    
    // Verifica se é usuário financeiro
    const isFinanceiro = user.role === 'financeiro';
    
    // Converte dados para formato Excel
    const excelData = clientesToExcelData(clientes, isFinanceiro);
    
    // Cria workbook
    const workbook = XLSX.utils.book_new();
    
    // Cria worksheet com os dados
    const worksheet = XLSX.utils.json_to_sheet(excelData);
    
    // Configura largura das colunas dinamicamente baseado no que será exibido
    const columnWidths = [
      { wch: 25 }, // Nome
      { wch: 15 }, // CPF
      { wch: 15 }, // Telefone
      { wch: 20 }, // Construtora
      { wch: 12 }, // Água
      { wch: 15 }, // Cartão de Crédito
      { wch: 15 }, // Cheque Especial
      { wch: 12 }, // Condomínio
      { wch: 12 }, // IPTU
      { wch: 12 }, // Matrícula
      { wch: 18 }, // Prestação Habitacional
      { wch: 12 }, // Procuração
    ];
    
    // Adicionar colunas de saldo devedor apenas se não for financeiro
    if (!isFinanceiro) {
      columnWidths.push(
        { wch: 18 }, // Saldo Devedor Caixa
        { wch: 20 }, // Saldo Devedor Construtora
      );
    }
    
    // Continuar com campos de venda
    columnWidths.push(
      { wch: 18 }, // Comissão Imobiliária
      { wch: 12 }, // ITBI
      { wch: 12 }, // Taxa à Vista
      { wch: 12 }, // Taxa Caixa
      { wch: 18 }, // Registro de Imóveis
      { wch: 12 }, // RCPM
      { wch: 12 }, // Custo Total
      { wch: 16 }, // Custos Imobiliária
      { wch: 16 }, // Custos Construtora
      { wch: 16 }, // Custos Corretor
      { wch: 16 }, // Custos Cliente
    );
    
    // Adicionar colunas de lucro apenas se não for financeiro
    if (!isFinanceiro) {
      columnWidths.push(
        { wch: 15 }, // Lucro % Desejado
        { wch: 18 }, // Lucro Valor Desejado
        { wch: 12 }, // Lucro Valor
        { wch: 15 }, // Preço de Venda
      );
    }
    
    // Adicionar larguras para campos customizados
    if (excelData.length > 0) {
      const firstRow = excelData[0];
      const customFieldsCount = Object.keys(firstRow).filter(key => 
        key.includes('(processo)') || key.includes('(venda)')
      ).length;
      
      for (let i = 0; i < customFieldsCount; i++) {
        columnWidths.push({ wch: 15 });
      }
    }
    
    worksheet['!cols'] = columnWidths;
    
    // Adiciona worksheet ao workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Clientes');
    
    // Gera buffer
    const excelBuffer = XLSX.write(workbook, { 
      bookType: 'xlsx', 
      type: 'array' 
    });
    
    // Cria blob
    return new Blob([excelBuffer], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    });
  }

  /**
   * Faz o download de um blob como arquivo Excel
   */
  private static async downloadBlob(
    blob: Blob,
    props: ExcelGeneratorProps,
    options?: ExcelDownloadOptions
  ): Promise<void> {
    const fileName = options?.fileName || props.fileName || generateExcelFileName();
    
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    
    try {
      link.href = url;
      link.download = fileName;
      link.click();
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  /**
   * Gera Excel com nome personalizado
   */
  static async generateWithCustomName(
    clientes: ExcelGeneratorProps['clientes'],
    user: ExcelGeneratorProps['user'],
    fileName: string,
    options?: ExcelDownloadOptions
  ): Promise<void> {
    return this.generateAndDownload({
      clientes,
      user,
      fileName
    }, options);
  }
}
