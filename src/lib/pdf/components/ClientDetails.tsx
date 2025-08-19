import React from "react";
import { Text, View } from "@react-pdf/renderer";
import { pdfStyles } from "../styles";
import { formatCPF, formatPhone } from "../../../lib/formatters";
import {
  formatCurrency,
  // calculateProfitPercentage, // Comentado - substituído por valorVenda
  mapProcessCosts,
  mapSaleCosts,
} from "../utils";
import { calculatePagadorSummary } from "../../../utils/pagador-utils";
import { CostsSection } from "./CostsSection";
import type { Cliente } from "../../../types/cliente";

export const ClientDetails: React.FC<{
  cliente: Cliente;
  index: number;
  user?: { role?: string };
}> = ({ cliente, index, user }) => {
  // Campos de lucro comentados - substituídos por valorVenda
  // const lucroPercentual = calculateProfitPercentage(
  //   cliente.lucroValor,
  //   cliente.custoTotal
  // );
  const isFinanceiro = user?.role === "financeiro";
  const custosProcesso = mapProcessCosts(cliente, isFinanceiro);
  const custosVenda = mapSaleCosts(cliente);
  const pagadorSummary = calculatePagadorSummary(cliente);

  return (
    <View style={pdfStyles.clientContainer} break={index > 0}>
      <Text style={pdfStyles.clientHeader}>
        {index + 1}. {cliente.nome}
      </Text>

      {/* Informações básicas do cliente */}
      <View style={pdfStyles.clientInfo}>
        <View style={pdfStyles.infoRow}>
          <Text style={pdfStyles.infoLabel}>CPF:</Text>
          <Text style={pdfStyles.infoValue}>
            {formatCPF(cliente.cpf?.toString() || "")}
          </Text>
        </View>
        <View style={pdfStyles.infoRow}>
          <Text style={pdfStyles.infoLabel}>Telefone:</Text>
          <Text style={pdfStyles.infoValue}>
            {formatPhone(cliente.telefone || "")}
          </Text>
        </View>
        <View style={pdfStyles.infoRow}>
          <Text style={pdfStyles.infoLabel}>Construtora:</Text>
          <Text style={pdfStyles.infoValue}>{cliente.construtora || ""}</Text>
        </View>
      </View>

      {/* Custos do Processo */}
      <CostsSection title="Custos do Processo:" costs={custosProcesso} />

      {/* Custos de Venda */}
      <CostsSection title="Custos de Venda:" costs={custosVenda} withSpacing />

      {/* Totais */}
      <View style={pdfStyles.totalsSection}>
        <Text style={pdfStyles.costsTitle}>Resumo Financeiro:</Text>
        <View style={pdfStyles.totalItem}>
          <Text style={pdfStyles.totalLabel}>Custo Total:</Text>
          <Text style={pdfStyles.totalValue}>
            {formatCurrency(cliente.custoTotal || 0)}
          </Text>
        </View>
        {/* Informações de valor de venda - ocultar para usuários financeiros */}
        {!isFinanceiro && (
          <>
            <View style={pdfStyles.totalItem}>
              <Text style={pdfStyles.totalLabel}>Valor de Venda:</Text>
              <Text style={pdfStyles.totalValue}>
                {formatCurrency(cliente.valorVenda || 0)}
              </Text>
            </View>
            <View style={pdfStyles.totalItem}>
              <Text style={pdfStyles.totalLabel}>Lucro em Valor:</Text>
              <Text style={pdfStyles.profitValue}>
                {formatCurrency(cliente.lucroValor || 0)}
              </Text>
            </View>
            <View style={pdfStyles.totalItem}>
              <Text style={pdfStyles.totalLabel}>Margem de Lucro:</Text>
              <Text style={pdfStyles.profitValue}>
                {(() => {
                  const custoTotal = cliente.custoTotal || 0;
                  const lucroValor = cliente.lucroValor || 0;

                  if (custoTotal === 0) return "0,00%";

                  const percentualLucro = (lucroValor * 100) / custoTotal;
                  return new Intl.NumberFormat("pt-BR", {
                    style: "percent",
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  }).format(percentualLucro / 100);
                })()}
              </Text>
            </View>
            {/* Campos de lucro comentados - substituídos por valorVenda 
            <View style={pdfStyles.totalItem}>
              <Text style={pdfStyles.totalLabel}>Preço de Venda:</Text>
              <Text style={pdfStyles.totalValue}>
                {formatCurrency(cliente.precoVenda || 0)}
              </Text>
            </View>
            <View style={pdfStyles.totalItem}>
              <Text style={pdfStyles.totalLabel}>Lucro:</Text>
              <Text style={pdfStyles.profitValue}>
                {formatCurrency(cliente.lucroValor || 0)} (
                {lucroPercentual.toFixed(2)}%)
              </Text>
            </View>
            */}
          </>
        )}
      </View>

      {/* Seção de Custos por Pagador */}
      {(pagadorSummary.totals.imobiliaria > 0 ||
        pagadorSummary.totals.construtora > 0 ||
        pagadorSummary.totals.corretor > 0 ||
        pagadorSummary.totals.cliente > 0) && (
        <View style={pdfStyles.totalsSection}>
          <Text style={pdfStyles.costsTitle}>Custos por Pagador:</Text>
          {pagadorSummary.totals.imobiliaria > 0 && (
            <View style={pdfStyles.totalItem}>
              <Text style={pdfStyles.totalLabel}>Imobiliária:</Text>
              <Text style={pdfStyles.totalValue}>
                {formatCurrency(pagadorSummary.totals.imobiliaria)}
              </Text>
            </View>
          )}
          {pagadorSummary.totals.construtora > 0 && (
            <View style={pdfStyles.totalItem}>
              <Text style={pdfStyles.totalLabel}>Construtora:</Text>
              <Text style={pdfStyles.totalValue}>
                {formatCurrency(pagadorSummary.totals.construtora)}
              </Text>
            </View>
          )}
          {pagadorSummary.totals.corretor > 0 && (
            <View style={pdfStyles.totalItem}>
              <Text style={pdfStyles.totalLabel}>Corretor:</Text>
              <Text style={pdfStyles.totalValue}>
                {formatCurrency(pagadorSummary.totals.corretor)}
              </Text>
            </View>
          )}
          {pagadorSummary.totals.cliente > 0 && (
            <View style={pdfStyles.totalItem}>
              <Text style={pdfStyles.totalLabel}>Cliente:</Text>
              <Text style={pdfStyles.totalValue}>
                {formatCurrency(pagadorSummary.totals.cliente)}
              </Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
};
