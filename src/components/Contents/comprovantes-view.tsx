import { useState } from 'react';
import { Button } from '../ui/button';
import { Download, FileText, Eye } from 'lucide-react';
import { comprovantesService } from '../../services/firebase-comprovantes';
import type { Cliente } from '../../types/cliente';

interface ComprovantesViewProps {
  cliente: Cliente;
}

export function ComprovantesView({ cliente }: ComprovantesViewProps) {
  const [downloading, setDownloading] = useState<string | null>(null);

  const handleDownload = async (campo: string, url: string) => {
    setDownloading(campo);
    try {
      await comprovantesService.downloadComprovante(url, `${cliente.nome}_${campo}_comprovante`);
    } catch (error) {
      console.error('Erro ao baixar comprovante:', error);
    } finally {
      setDownloading(null);
    }
  };

  const comprovantesData = [
    // Custos do processo
    { campo: 'agua', label: 'Conta de Água', categoria: 'Custos do Processo' },
    { campo: 'cartaoCredito', label: 'Cartão de Crédito', categoria: 'Custos do Processo' },
    { campo: 'chequeEspecial', label: 'Cheque Especial', categoria: 'Custos do Processo' },
    { campo: 'condominio', label: 'Condomínio', categoria: 'Custos do Processo' },
    { campo: 'iptu', label: 'IPTU', categoria: 'Custos do Processo' },
    { campo: 'matricula', label: 'Matrícula', categoria: 'Custos do Processo' },
    { campo: 'prestacaoHabitacional', label: 'Prestação Habitacional', categoria: 'Custos do Processo' },
    { campo: 'procuracao', label: 'Procuração', categoria: 'Custos do Processo' },
    { campo: 'saldoDevedorCaixa', label: 'Saldo Devedor Caixa', categoria: 'Custos do Processo' },
    { campo: 'saldoDevedorConstrutora', label: 'Saldo Devedor Construtora', categoria: 'Custos do Processo' },

    // Custos da venda
    { campo: 'comissaoImobiliaria', label: 'Comissão Imobiliária', categoria: 'Custos da Venda' },
    { campo: 'itbi', label: 'ITBI', categoria: 'Custos da Venda' },
    { campo: 'taxaVista', label: 'Taxa à Vista', categoria: 'Custos da Venda' },
    { campo: 'taxaCaixa', label: 'Taxa Caixa', categoria: 'Custos da Venda' },
    { campo: 'registroImoveis', label: 'Registro de Imóveis', categoria: 'Custos da Venda' },
  ];

  // Filtrar apenas comprovantes que existem
  const comprovantesExistentes = comprovantesData.filter(
    item => cliente.comprovantes?.[item.campo as keyof typeof cliente.comprovantes]
  );

  // Agrupar por categoria
  const comprovantesAgrupados = comprovantesExistentes.reduce((acc, item) => {
    if (!acc[item.categoria]) {
      acc[item.categoria] = [];
    }
    acc[item.categoria].push(item);
    return acc;
  }, {} as Record<string, typeof comprovantesData>);

  if (comprovantesExistentes.length === 0) {
    return (
      <div className="p-6 text-center">
        <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <p className="text-gray-500">Nenhum comprovante anexado ainda.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {Object.entries(comprovantesAgrupados).map(([categoria, items]) => (
        <div key={categoria} className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">
            {categoria}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map(item => {
              const url = cliente.comprovantes?.[item.campo as keyof typeof cliente.comprovantes];
              if (!url) return null;

              return (
                <div
                  key={item.campo}
                  className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <FileText className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />

                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium text-gray-900 truncate">
                        {item.label}
                      </h4>
                      <p className="text-xs text-gray-500 mt-1">
                        Comprovante anexado
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDownload(item.campo, url)}
                      disabled={downloading === item.campo}
                      className="flex-1 h-8 text-xs"
                    >
                      {downloading === item.campo ? (
                        <>
                          <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-current mr-1" />
                          Baixando...
                        </>
                      ) : (
                        <>
                          <Download className="h-3 w-3 mr-1" />
                          Baixar
                        </>
                      )}
                    </Button>

                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => window.open(url, '_blank')}
                      className="h-8 w-8 p-0"
                      title="Visualizar"
                    >
                      <Eye className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
