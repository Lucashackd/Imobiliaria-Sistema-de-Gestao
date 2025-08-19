import React from "react";
import { Text, View } from "@react-pdf/renderer";
import { pdfStyles } from "../styles";
import {
  formatCurrency,
  calculateSummaryTotals,
  calculateCostsByPayer,
} from "../utils";
import type { Cliente } from "../../../types/cliente";

export const ExecutiveSummary: React.FC<{
  clientes: Cliente[];
  user: { role?: string };
}> = ({ clientes, user }) => {
  const { totalClientes, custosTotais, vendasTotais, lucroTotal } =
    calculateSummaryTotals(clientes);
  const isFinanceiro = user.role === "financeiro";
  const custosPorPagador = calculateCostsByPayer(clientes);

  return (
    <View style={pdfStyles.section}>
      <Text style={pdfStyles.sectionTitle}>Resumo Executivo</Text>

      {/* Resumo Geral */}
      <View style={pdfStyles.summaryContainer}>
        <View style={pdfStyles.summaryItem}>
          <Text style={pdfStyles.summaryLabel}>Total de Clientes:</Text>
          <Text style={pdfStyles.summaryValue}>{totalClientes}</Text>
        </View>
        <View style={pdfStyles.summaryItem}>
          <Text style={pdfStyles.summaryLabel}>Custos Totais:</Text>
          <Text style={pdfStyles.summaryValue}>
            {formatCurrency(custosTotais)}
          </Text>
        </View>
        {/* Informações de vendas e lucro - ocultar para usuários financeiros */}
        {!isFinanceiro && (
          <>
            <View style={pdfStyles.summaryItem}>
              <Text style={pdfStyles.summaryLabel}>Vendas Totais:</Text>
              <Text style={pdfStyles.summaryValue}>
                {formatCurrency(vendasTotais)}
              </Text>
            </View>
            <View style={pdfStyles.summaryItem}>
              <Text style={pdfStyles.summaryLabel}>Lucro Total:</Text>
              <Text style={pdfStyles.summaryValueProfit}>
                {formatCurrency(lucroTotal)}
              </Text>
            </View>
          </>
        )}
      </View>

      {/* Custos por Pagador */}
      <View style={{ marginTop: 20 }}>
        <Text style={pdfStyles.costsTitle}>Custos por Pagador</Text>
        <View style={pdfStyles.summaryContainer}>
          <View style={pdfStyles.summaryItem}>
            <Text style={pdfStyles.summaryLabel}>Imobiliária:</Text>
            <Text style={pdfStyles.summaryValue}>
              {formatCurrency(custosPorPagador.imobiliaria)}
            </Text>
          </View>
          <View style={pdfStyles.summaryItem}>
            <Text style={pdfStyles.summaryLabel}>Construtora:</Text>
            <Text style={pdfStyles.summaryValue}>
              {formatCurrency(custosPorPagador.construtora)}
            </Text>
          </View>
          <View style={pdfStyles.summaryItem}>
            <Text style={pdfStyles.summaryLabel}>Corretor:</Text>
            <Text style={pdfStyles.summaryValue}>
              {formatCurrency(custosPorPagador.corretor)}
            </Text>
          </View>
          <View style={pdfStyles.summaryItem}>
            <Text style={pdfStyles.summaryLabel}>Cliente:</Text>
            <Text style={pdfStyles.summaryValue}>
              {formatCurrency(custosPorPagador.cliente)}
            </Text>
          </View>
          <View style={pdfStyles.summaryItem}>
            <Text style={pdfStyles.summaryLabel}>Não Informado:</Text>
            <Text style={pdfStyles.summaryValue}>
              {formatCurrency(custosPorPagador.naoInformado)}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};
