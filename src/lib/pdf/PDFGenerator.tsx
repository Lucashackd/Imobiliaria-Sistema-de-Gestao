import { pdf } from "@react-pdf/renderer";
import { PDFDocument } from "./templates/PDFDocument";
import { generateFileName } from "./utils";
import type {
  PDFGeneratorProps,
  PDFDownloadOptions,
  ClienteHistoricoPDF,
} from "./types";

export class PDFGenerator {
  /**
   * Gera e faz o download de um PDF
   */
  static async generateAndDownload(
    props: PDFGeneratorProps,
    options?: PDFDownloadOptions
  ): Promise<void> {
    try {
      const blob = await this.generateBlob(props);
      await this.downloadBlob(blob, props, options);

      options?.onSuccess?.();
    } catch (error) {
      const pdfError =
        error instanceof Error
          ? error
          : new Error("Erro desconhecido ao gerar PDF");
      console.error("Erro ao gerar PDF:", pdfError);
      options?.onError?.(pdfError);
      throw pdfError;
    }
  }

  /**
   * Gera apenas o blob do PDF sem fazer download
   */
  static async generateBlob(props: PDFGeneratorProps): Promise<Blob> {
    const document = <PDFDocument {...props} />;
    const asPdf = pdf(document);
    return await asPdf.toBlob();
  }

  /**
   * Faz o download de um blob como arquivo PDF
   */
  private static async downloadBlob(
    blob: Blob,
    props: PDFGeneratorProps,
    options?: PDFDownloadOptions
  ): Promise<void> {
    const fileName =
      options?.fileName ||
      generateFileName(props.isIndividual, props.clientes[0]);

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    try {
      link.href = url;
      link.download = fileName;
      link.click();
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  /**
   * Gera PDF para relatório geral
   */
  static async generateGeneralReport(
    clientes: PDFGeneratorProps["clientes"],
    user: PDFGeneratorProps["user"],
    options?: PDFDownloadOptions
  ): Promise<void> {
    return this.generateAndDownload(
      {
        isIndividual: false,
        clientes,
        user,
      },
      options
    );
  }

  /**
   * Gera PDF para relatório individual
   */
  static async generateIndividualReport(
    cliente: PDFGeneratorProps["clientes"][0],
    user: PDFGeneratorProps["user"],
    historico?: ClienteHistoricoPDF[],
    options?: PDFDownloadOptions
  ): Promise<void> {
    return this.generateAndDownload(
      {
        isIndividual: true,
        clientes: [cliente],
        user,
        historico,
      },
      options
    );
  }
}
