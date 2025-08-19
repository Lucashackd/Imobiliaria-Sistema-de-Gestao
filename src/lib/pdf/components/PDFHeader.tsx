import React from "react";
import { Text, View } from "@react-pdf/renderer";
import { pdfStyles } from "../styles";
import { formatDate } from "../utils";
import type { PDFHeaderProps } from "../types";

export const PDFHeader: React.FC<PDFHeaderProps> = ({ reportType, user }) => (
  <View style={pdfStyles.header}>
    <Text style={pdfStyles.companyTitle}>
      Sistema de Gestão - Recuperação Imobiliária
    </Text>
    <Text style={pdfStyles.reportType}>{reportType}</Text>
    <Text style={pdfStyles.reportInfo}>Data: {formatDate(new Date())}</Text>
    <Text style={pdfStyles.reportInfo}>
      Gerado por: {user.nome} (
      {user.role.charAt(0).toUpperCase() + user.role.slice(1)})
    </Text>
  </View>
);
