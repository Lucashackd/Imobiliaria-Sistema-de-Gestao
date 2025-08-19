import React from "react";
import { Text, View } from "@react-pdf/renderer";
import { pdfStyles } from "../styles";
import { formatCurrency } from "../utils";

function formatFieldValue(value: unknown) {
  if (typeof value === "number") {
    return formatCurrency(value);
  }
  if (typeof value === "boolean") {
    return value ? "Sim" : "Não";
  }
  if (value instanceof Date) {
    return value.toLocaleDateString("pt-BR");
  }
  if (typeof value === "string") {
    return value;
  }
  return String(value ?? "");
}

const camposPessoais = ["nome", "cpf", "telefone", "construtora"];
const camposProcesso = [
  "agua",
  "cartaoCredito",
  "chequeEspecial",
  "condominio",
  "iptu",
  "matricula",
  "prestacaoHabitacional",
  "procuracao",
  "saldoDevedorCaixa",
  "saldoDevedorConstrutora",
  "diverso1",
  "diverso2",
  "diverso3",
];
const camposVenda = [
  "comissaoImobiliaria",
  "itbi",
  "registroImoveis",
  "taxaVista",
  "taxaCaixa",
  "rcpm",
  "diverso4",
  "diverso5",
  "diverso6",
];
const camposResumo = ["custoTotal", "precoVenda", "lucroValor"];

const fieldLabels: Record<string, string> = {
  nome: "Nome",
  cpf: "CPF",
  telefone: "Telefone",
  construtora: "Construtora",
  agua: "Água",
  cartaoCredito: "Cartão de Crédito",
  chequeEspecial: "Cheque Especial",
  condominio: "Condomínio",
  iptu: "IPTU",
  matricula: "Matrícula",
  prestacaoHabitacional: "Prestação Habitacional",
  procuracao: "Procuração",
  saldoDevedorCaixa: "Saldo Devedor Caixa",
  saldoDevedorConstrutora: "Saldo Devedor Construtora",
  diverso1: "Diversos 1",
  diverso2: "Diversos 2",
  diverso3: "Diversos 3",
  comissaoImobiliaria: "Comissão Imobiliária",
  itbi: "ITBI",
  registroImoveis: "Registro de Imóveis",
  taxaVista: "Taxa à Vista",
  taxaCaixa: "Taxa Caixa",
  rcpm: "RCPM",
  diverso4: "Diversos 4",
  diverso5: "Diversos 5",
  diverso6: "Diversos 6",
  custoTotal: "Custo Total",
  precoVenda: "Preço de Venda",
  lucroValor: "Lucro",
};

export const ClientHistory: React.FC<{
  historico: Array<{
    id?: string;
    [key: string]: unknown;
    createdBy: string;
    updatedAt: Date;
    createdAt?: Date;
    isInitialRecord?: boolean;
  }>;
  user?: { role?: string };
}> = ({ historico, user }) => {
  const isFinanceiro = user?.role === "financeiro";

  // Filtrar campos baseado no role do usuário
  const getFilteredCamposProcesso = () => {
    if (isFinanceiro) {
      return camposProcesso.filter(
        (campo) =>
          !["saldoDevedorCaixa", "saldoDevedorConstrutora"].includes(campo)
      );
    }
    return camposProcesso;
  };

  const getFilteredCamposResumo = () => {
    if (isFinanceiro) {
      return camposResumo.filter(
        (campo) => !["precoVenda", "lucroValor"].includes(campo)
      );
    }
    return camposResumo;
  };

  const filteredCamposProcesso = getFilteredCamposProcesso();
  const filteredCamposResumo = getFilteredCamposResumo();
  return (
    <>
      {historico.map((registro, idx) => {
        // Verifica se há campos presentes em cada seção
        const hasPessoais = camposPessoais.some(
          (key) => registro[key] !== undefined && registro[key] !== null
        );
        const hasProcesso = filteredCamposProcesso.some(
          (key) => registro[key] !== undefined && registro[key] !== null
        );
        const hasVenda = camposVenda.some(
          (key) => registro[key] !== undefined && registro[key] !== null
        );
        const hasResumo = filteredCamposResumo.some(
          (key) => registro[key] !== undefined && registro[key] !== null
        );
        return (
          <View key={registro.id || idx} break>
            <Text style={pdfStyles.sectionTitle}>
              {registro.isInitialRecord
                ? "Registro Inicial"
                : `Atualização em ${registro.updatedAt.toLocaleDateString(
                    "pt-BR"
                  )}`}
            </Text>

            {/* Dados Pessoais */}
            {hasPessoais && (
              <>
                <Text style={pdfStyles.clientHeader}>Dados Pessoais</Text>
                <View style={pdfStyles.clientInfo}>
                  {camposPessoais.map((key) =>
                    registro[key] !== undefined && registro[key] !== null ? (
                      <View key={key} style={pdfStyles.infoRow}>
                        <Text style={pdfStyles.infoLabel}>
                          {fieldLabels[key]}:
                        </Text>
                        <Text style={pdfStyles.infoValue}>
                          {formatFieldValue(registro[key])}
                        </Text>
                      </View>
                    ) : null
                  )}
                </View>
              </>
            )}

            {/* Custos do Processo */}
            {hasProcesso && (
              <>
                <Text style={pdfStyles.costsTitle}>Custos do Processo</Text>
                <View style={pdfStyles.costsGrid}>
                  {filteredCamposProcesso.map((key) =>
                    registro[key] !== undefined && registro[key] !== null ? (
                      <View key={key} style={pdfStyles.costItem}>
                        <Text style={pdfStyles.costLabel}>
                          {fieldLabels[key]}
                        </Text>
                        <Text style={pdfStyles.costValue}>
                          {formatFieldValue(registro[key])}
                        </Text>
                      </View>
                    ) : null
                  )}
                </View>
              </>
            )}

            {/* Custos de Venda */}
            {hasVenda && (
              <>
                <Text style={pdfStyles.costsTitleWithSpacing}>
                  Custos de Venda
                </Text>
                <View style={pdfStyles.costsGrid}>
                  {camposVenda.map((key) =>
                    registro[key] !== undefined && registro[key] !== null ? (
                      <View key={key} style={pdfStyles.costItem}>
                        <Text style={pdfStyles.costLabel}>
                          {fieldLabels[key]}
                        </Text>
                        <Text style={pdfStyles.costValue}>
                          {formatFieldValue(registro[key])}
                        </Text>
                      </View>
                    ) : null
                  )}
                </View>
              </>
            )}

            {/* Resumo Financeiro */}
            {hasResumo && (
              <View style={pdfStyles.totalsSection}>
                {filteredCamposResumo.map((key) =>
                  registro[key] !== undefined && registro[key] !== null ? (
                    <View key={key} style={pdfStyles.totalItem}>
                      <Text style={pdfStyles.totalLabel}>
                        {fieldLabels[key]}
                      </Text>
                      <Text
                        style={
                          key === "lucroValor"
                            ? pdfStyles.profitValue
                            : pdfStyles.totalValue
                        }
                      >
                        {formatFieldValue(registro[key])}
                      </Text>
                    </View>
                  ) : null
                )}
              </View>
            )}

            <Text style={pdfStyles.infoLabel}>
              Atualizado por: {registro.createdBy}
            </Text>
          </View>
        );
      })}
    </>
  );
};
