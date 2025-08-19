import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TabsContent } from "@/components/ui/tabs";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useClientes } from "@/contexts/cliente-context";
import { useAuth } from "@/contexts/auth-context";
import { DownloadFilePopover } from "@/components/Contents/download-file-popover";
import {
  BanknoteArrowDown,
  FileSpreadsheet,
  HandCoins,
  Users,
  Wallet,
} from "lucide-react";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

export function Dashboard() {
  const { clientes } = useClientes();
  const { user } = useAuth();

  const isFinanceiro = user?.role === "financeiro";

  // Calcular totais baseados nos dados reais do Firestore
  const calcularTotais = () => {
    const totalClientes = clientes.length;

    const custosTotais = clientes.reduce((total, cliente) => {
      return total + (cliente.custoTotal || 0);
    }, 0);

    // Campos de lucro comentados - substituídos por valorVenda
    const vendasTotais = clientes.reduce((total, cliente) => {
      return total + (cliente.valorVenda || 0);
    }, 0);

    const lucroTotal = clientes.reduce((total, cliente) => {
      // O lucro é o valor calculado (valorVenda - custoTotal)
      return total + (cliente.lucroValor || 0);
    }, 0);

    // const vendasTotais = clientes.reduce((total, cliente) => {
    //   return total + (cliente.precoVenda || 0);
    // }, 0);

    // const lucroTotal = clientes.reduce((total, cliente) => {
    //   return total + (cliente.lucroValor || 0);
    // }, 0);

    return {
      totalClientes,
      custosTotais,
      vendasTotais,
      lucroTotal,
    };
  };

  const { totalClientes, custosTotais, vendasTotais, lucroTotal } =
    calcularTotais();

  // Função para formatar valores monetários
  const formatarMoeda = (valor: number) => {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
      minimumFractionDigits: 2,
    });
  };

  // Função para calcular dados mensais baseados nos clientes reais
  const calcularDadosMensais = () => {
    const dadosPorMes: {
      [key: string]: { vendas: number; custos: number; lucro: number };
    } = {};

    // Inicializar os últimos 6 meses
    const hoje = new Date();
    const mesesNomes = [
      "Jan",
      "Fev",
      "Mar",
      "Abr",
      "Mai",
      "Jun",
      "Jul",
      "Ago",
      "Set",
      "Out",
      "Nov",
      "Dez",
    ];

    for (let i = 5; i >= 0; i--) {
      const data = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1);
      const mesNome = mesesNomes[data.getMonth()];
      dadosPorMes[mesNome] = { vendas: 0, custos: 0, lucro: 0 };
    }

    // Agrupar clientes por mês de criação
    clientes.forEach((cliente) => {
      if (cliente.createdAt) {
        const dataCliente =
          cliente.createdAt instanceof Date
            ? cliente.createdAt
            : new Date(cliente.createdAt);
        const mesNome = mesesNomes[dataCliente.getMonth()];

        if (dadosPorMes[mesNome]) {
          // Campos de lucro comentados - substituídos por valorVenda
          dadosPorMes[mesNome].vendas += cliente.valorVenda || 0;
          dadosPorMes[mesNome].custos += cliente.custoTotal || 0;
          dadosPorMes[mesNome].lucro += cliente.lucroValor || 0; // Lucro é o valor calculado
          // dadosPorMes[mesNome].vendas += cliente.precoVenda || 0;
          // dadosPorMes[mesNome].lucro += cliente.lucroValor || 0;
        }
      }
    });

    return Object.keys(dadosPorMes).map((mes) => ({
      mes,
      ...dadosPorMes[mes],
    }));
  };

  // Função para calcular dados trimestrais
  const calcularDadosTrimestrais = () => {
    const dadosPorTrimestre: { [key: string]: { lucro: number } } = {
      Q1: { lucro: 0 },
      Q2: { lucro: 0 },
      Q3: { lucro: 0 },
      Q4: { lucro: 0 },
    };

    clientes.forEach((cliente) => {
      if (cliente.createdAt) {
        const dataCliente =
          cliente.createdAt instanceof Date
            ? cliente.createdAt
            : new Date(cliente.createdAt);
        const mes = dataCliente.getMonth() + 1; // getMonth() retorna 0-11, precisamos 1-12

        let trimestre: string;
        if (mes <= 3) trimestre = "Q1";
        else if (mes <= 6) trimestre = "Q2";
        else if (mes <= 9) trimestre = "Q3";
        else trimestre = "Q4";

        // Campos de lucro comentados - substituídos por valorVenda
        dadosPorTrimestre[trimestre].lucro += cliente.lucroValor || 0; // Lucro é o valor calculado
        // dadosPorTrimestre[trimestre].lucro += cliente.lucroValor || 0;
      }
    });

    return Object.keys(dadosPorTrimestre).map((trimestre) => ({
      trimestre,
      ...dadosPorTrimestre[trimestre],
    }));
  };

  const vendasMensais = calcularDadosMensais();
  const crescimentoLucro = calcularDadosTrimestrais();

  return (
    <TabsContent value="dashboard">
      <div className="flex flex-col gap-6">
        <div className="flex justify-between items-start">
          <div className="flex flex-col gap-0.5">
            <h2 className="text-3xl font-light">Dashboard</h2>

            <h3 className="text-base text-muted-foreground">
              Gerencie seus clientes e relatórios
            </h3>
          </div>

          <Popover>
            <PopoverTrigger asChild>
              <Button size={"icon"} className="md:w-auto md:px-3">
                <FileSpreadsheet />

                <span className="hidden md:block">Baixar relatório</span>
              </Button>
            </PopoverTrigger>

            <PopoverContent>
              <DownloadFilePopover />
            </PopoverContent>
          </Popover>
        </div>

        <div
          className={`grid gap-4 grid-cols-1 md:grid-cols-2 ${
            isFinanceiro ? "lg:grid-cols-2" : "lg:grid-cols-4"
          }`}
        >
          <Card
            className="
          flex flex-col justify-between 
          bg-gradient-to-br from-orange-50 to-orange-100 
          border-orange-200
          "
          >
            <CardHeader>
              <CardTitle className="text-orange-900 text-lg">
                Total de Clientes
              </CardTitle>
            </CardHeader>

            <CardContent className="flex gap-2 items-center">
              <Users size={32} className="text-orange-700" />

              <span className="text-orange-900 w-full font-bold text-xl lg:text-lg xl:text-xl">
                {totalClientes}
              </span>
            </CardContent>
          </Card>

          <Card
            className="
          flex flex-col justify-between 
          bg-gradient-to-br from-zinc-50 to-zinc-100 
          border-zinc-200
          "
          >
            <CardHeader>
              <CardTitle className="text-zinc-800 text-lg">
                Custos Totais
              </CardTitle>
            </CardHeader>

            <CardContent className="flex gap-2 items-center">
              <Wallet size={32} className="text-zinc-600" />

              <span className="text-zinc-800 w-full font-bold text-xl lg:text-lg xl:text-xl">
                {formatarMoeda(custosTotais)}
              </span>
            </CardContent>
          </Card>

          {/* Ocultar informações de vendas e lucro para usuários financeiros */}
          {!isFinanceiro && (
            <>
              <Card
                className="
              flex flex-col justify-between 
              bg-gradient-to-br from-amber-50 to-amber-100 
              border-amber-200
              "
              >
                <CardHeader>
                  <CardTitle className="text-amber-900 text-lg">
                    Vendas Totais
                  </CardTitle>
                </CardHeader>

                <CardContent className="flex gap-2 items-center">
                  <BanknoteArrowDown size={32} className="text-amber-700" />

                  <span className="text-amber-900 w-full font-bold text-xl lg:text-lg xl:text-xl">
                    {formatarMoeda(vendasTotais)}
                  </span>
                </CardContent>
              </Card>

              <Card
                className="
              flex flex-col justify-between 
              bg-gradient-to-br from-orange-100 to-orange-200 
              border-orange-300
              "
              >
                <CardHeader>
                  <CardTitle className="text-orange-900 text-lg">
                    Lucro Total
                  </CardTitle>
                </CardHeader>

                <CardContent className="flex gap-2 items-center">
                  <HandCoins size={32} className="text-orange-700" />

                  <span className="text-orange-900 w-full font-bold text-xl lg:text-lg xl:text-xl">
                    {formatarMoeda(lucroTotal)}
                  </span>
                </CardContent>
              </Card>
            </>
          )}
        </div>

        <div
          className={`grid gap-6 ${
            isFinanceiro ? "grid-cols-1" : "grid-cols-1 lg:grid-cols-2"
          }`}
        >
          {/* Gráfico de Vendas Mensais */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                {isFinanceiro
                  ? "Custos Mensais"
                  : "Vendas, Custos e Lucro Mensais"}
              </CardTitle>
            </CardHeader>

            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={vendasMensais}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="mes" />
                  <YAxis
                    tickFormatter={(value) => {
                      if (value >= 1000000) {
                        return `R$ ${(value / 1000000).toFixed(0)}M`;
                      } else if (value >= 1000) {
                        return `R$ ${(value / 1000).toFixed(0)}K`;
                      }
                      return `R$ ${value.toFixed(0)}`;
                    }}
                  />
                  <Tooltip
                    formatter={(value) => {
                      const num = value as number;
                      if (num >= 1000000) {
                        return [`R$ ${(num / 1000000).toFixed(1)}M`, ""];
                      } else if (num >= 1000) {
                        return [`R$ ${(num / 1000).toFixed(1)}K`, ""];
                      }
                      return [`R$ ${num.toFixed(0)}`, ""];
                    }}
                    labelFormatter={(label) => `Mês: ${label}`}
                  />
                  <Legend />
                  {/* Mostrar todas as linhas para usuários não financeiros, apenas custos para financeiros */}
                  {!isFinanceiro && (
                    <Line
                      type="monotone"
                      dataKey="vendas"
                      stroke="#f97316"
                      strokeWidth={2}
                      name="Vendas"
                    />
                  )}
                  <Line
                    type="monotone"
                    dataKey="custos"
                    stroke="#6b7280"
                    strokeWidth={2}
                    name="Custos"
                  />
                  {!isFinanceiro && (
                    <Line
                      type="monotone"
                      dataKey="lucro"
                      stroke="#10b981"
                      strokeWidth={2}
                      name="Lucro"
                    />
                  )}
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Gráfico de Crescimento do Lucro - ocultar para usuários financeiros */}
          {!isFinanceiro && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  Crescimento do Lucro por Trimestre
                </CardTitle>
              </CardHeader>

              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={crescimentoLucro}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="trimestre" />
                    <YAxis
                      tickFormatter={(value) => {
                        if (value >= 1000000) {
                          return `R$ ${(value / 1000000).toFixed(0)}M`;
                        } else if (value >= 1000) {
                          return `R$ ${(value / 1000).toFixed(0)}K`;
                        }
                        return `R$ ${value.toFixed(0)}`;
                      }}
                    />
                    <Tooltip
                      formatter={(value) => {
                        const num = value as number;
                        if (num >= 1000000) {
                          return [`R$ ${(num / 1000000).toFixed(1)}M`, "Lucro"];
                        } else if (num >= 1000) {
                          return [`R$ ${(num / 1000).toFixed(1)}K`, "Lucro"];
                        }
                        return [`R$ ${num.toFixed(0)}`, "Lucro"];
                      }}
                      labelFormatter={(label) => `Trimestre: ${label}`}
                    />
                    <Area
                      type="monotone"
                      dataKey="lucro"
                      stroke="#f97316"
                      fill="#fed7aa"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </TabsContent>
  );
}
