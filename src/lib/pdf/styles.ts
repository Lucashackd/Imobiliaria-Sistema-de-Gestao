import { StyleSheet } from '@react-pdf/renderer';

export const pdfStyles = StyleSheet.create({
  // Layout geral
  page: {
    flexDirection: 'column',
    backgroundColor: '#FFFFFF',
    padding: 30,
    fontFamily: 'Helvetica',
  },

  // Cabeçalho
  header: {
    marginBottom: 30,
    alignItems: 'center',
  },
  companyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 5,
    textAlign: 'center',
  },
  reportType: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#374151',
    marginBottom: 15,
    textAlign: 'center',
  },
  reportInfo: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 3,
  },

  // Seções
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    paddingBottom: 5,
  },

  // Resumo executivo
  summaryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  summaryItem: {
    flex: 1,
    minWidth: '45%',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 11,
    color: '#6b7280',
    marginBottom: 2,
  },
  summaryValue: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  summaryValueProfit: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#10b981',
  },

  // Container do cliente
  clientContainer: {
    marginBottom: 20,
    border: '1 solid #e5e7eb',
    borderRadius: 5,
    padding: 15,
  },
  clientHeader: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 10,
  },

  // Informações básicas
  clientInfo: {
    marginBottom: 15,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  infoLabel: {
    fontSize: 10,
    color: '#6b7280',
    width: '35%',
  },
  infoValue: {
    fontSize: 10,
    color: '#1f2937',
    width: '65%',
  },

  // Seção de custos
  costsSection: {
    marginTop: 10,
  },
  costsSectionWithSpacing: {
    marginTop: 20,
  },
  costsTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
    marginTop: 0,
  },
  costsTitleWithSpacing: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
    marginTop: 15,
  },
  costsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
  },
  costItem: {
    width: '48%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 3,
    paddingHorizontal: 5,
  },
  costLabel: {
    fontSize: 9,
    color: '#6b7280',
  },
  costValue: {
    fontSize: 9,
    color: '#1f2937',
  },

  // Totais
  totalsSection: {
    marginTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    paddingTop: 10,
  },
  totalItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  totalLabel: {
    fontSize: 11,
    color: '#1f2937',
  },
  totalValue: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  profitValue: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#10b981',
  },
});
