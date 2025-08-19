import React from "react";
import { Document, Page, Text, View } from "@react-pdf/renderer";
import { pdfStyles } from "../styles";
import { PDFHeader } from "../components/PDFHeader";
import { ExecutiveSummary } from "../components/ExecutiveSummary";
import { ClientDetails } from "../components/ClientDetails";
import { ClientHistory } from "../components/ClientHistory";
import type { PDFGeneratorProps } from "../types";

export const PDFDocument: React.FC<PDFGeneratorProps> = ({
  isIndividual,
  clientes,
  user,
  historico,
}) => {
  const reportType = isIndividual
    ? "Relatório Individual de Cliente"
    : "Relatório Geral de Clientes";

  if (isIndividual && historico && historico.length > 0) {
    // Separa registro inicial e atualizações, ordena atualizações da mais recente para a mais antiga
    const registroInicial = historico.find((h) => h.isInitialRecord);
    const atualizacoes = historico
      .filter((h) => !h.isInitialRecord)
      .sort((a, b) => {
        const dateA = a.updatedAt instanceof Date ? a.updatedAt.getTime() : 0;
        const dateB = b.updatedAt instanceof Date ? b.updatedAt.getTime() : 0;
        return dateB - dateA; // Mais recente primeiro
      });
    const paginas = [
      ...atualizacoes,
      ...(registroInicial ? [registroInicial] : []),
    ];
    return (
      <Document>
        {/* Primeira página: detalhes do cliente */}
        <Page key="detalhes" size="A4" style={pdfStyles.page}>
          <PDFHeader reportType={reportType} user={user} />
          <View style={pdfStyles.section}>
            <Text style={pdfStyles.sectionTitle}>Dados do Cliente</Text>
            <ClientDetails cliente={clientes[0]} index={0} user={user} />
          </View>
        </Page>
        {/* Demais páginas: histórico (mais recente primeiro, registro inicial por último) */}
        {paginas.map((registro, idx) => (
          <Page key={registro.id || idx} size="A4" style={pdfStyles.page}>
            <PDFHeader reportType={reportType} user={user} />
            <View style={pdfStyles.section}>
              <Text style={pdfStyles.sectionTitle}>Histórico do Cliente</Text>
              <ClientHistory historico={[registro]} user={user} />
            </View>
          </Page>
        ))}
      </Document>
    );
  }

  return (
    <Document>
      <Page size="A4" style={pdfStyles.page}>
        <PDFHeader reportType={reportType} user={user} />

        {!isIndividual && <ExecutiveSummary clientes={clientes} user={user} />}

        <View style={pdfStyles.section}>
          <Text style={pdfStyles.sectionTitle}>
            {isIndividual ? "Dados do Cliente" : "Detalhamento por Cliente"}
          </Text>

          {clientes.map((cliente, index) => (
            <ClientDetails
              key={cliente.id}
              cliente={cliente}
              index={index}
              user={user}
            />
          ))}
        </View>
      </Page>
    </Document>
  );
};
