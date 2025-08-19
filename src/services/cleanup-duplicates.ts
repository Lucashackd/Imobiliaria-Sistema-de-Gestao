import { clienteService } from "./firebase-clientes";

/**
 * Função utilitária para limpar clientes duplicados por CPF
 * Mantém apenas o cliente mais antigo (primeiro criado) para cada CPF
 */
export async function cleanupDuplicateCPFs(): Promise<{
  duplicatesFound: number;
  duplicatesRemoved: number;
  errors: string[];
}> {
  const results = {
    duplicatesFound: 0,
    duplicatesRemoved: 0,
    errors: [] as string[]
  };

  try {
    
    // Buscar todos os clientes
    const clientes = await clienteService.getAllClientes();

    // Agrupar por CPF
    const clientesPorCPF = new Map<string, typeof clientes>();
    
    clientes.forEach(cliente => {
      if (!clientesPorCPF.has(cliente.cpf)) {
        clientesPorCPF.set(cliente.cpf, []);
      }
      clientesPorCPF.get(cliente.cpf)!.push(cliente);
    });

    // Identificar duplicatas
    const duplicatas = Array.from(clientesPorCPF.entries())
      .filter(([, clientesComMesmoCPF]) => clientesComMesmoCPF.length > 1);

    results.duplicatesFound = duplicatas.reduce(
      (total, [, clientesComMesmoCPF]) => total + (clientesComMesmoCPF.length - 1), 
      0
    );

    // Para cada CPF duplicado, manter apenas o mais antigo
    for (const [cpf, clientesComMesmoCPF] of duplicatas) {
      try {
        // Ordenar por data de criação (mais antigo primeiro)
        clientesComMesmoCPF.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
        
        const clientesParaRemover = clientesComMesmoCPF.slice(1);

        
        // Remover duplicatas
        for (const cliente of clientesParaRemover) {
          try {
            await clienteService.deleteCliente(cliente.id);
            results.duplicatesRemoved++;
          } catch (error) {
            const errorMsg = `Erro ao remover cliente ${cliente.id}: ${error instanceof Error ? error.message : 'Erro desconhecido'}`;
            console.error(`   ❌ ${errorMsg}`);
            results.errors.push(errorMsg);
          }
        }
      } catch (error) {
        const errorMsg = `Erro ao processar CPF ${cpf}: ${error instanceof Error ? error.message : 'Erro desconhecido'}`;
        console.error(`❌ ${errorMsg}`);
        results.errors.push(errorMsg);
      }
    }

    console.error(`   - Erros: ${results.errors.length}`);

    if (results.errors.length > 0) {
      console.error(`\n❌ Erros encontrados:`);
      results.errors.forEach(error => console.error(`   - ${error}`));
    }

    return results;

  } catch (error) {
    const errorMsg = `Erro geral na limpeza: ${error instanceof Error ? error.message : 'Erro desconhecido'}`;
    console.error(`❌ ${errorMsg}`);
    results.errors.push(errorMsg);
    return results;
  }
}

/**
 * Função para identificar CPFs duplicados sem removê-los
 * Útil para análise antes da limpeza
 */
export async function analyzeDuplicateCPFs(): Promise<{
  totalClients: number;
  uniqueCPFs: number;
  duplicatedCPFs: Array<{
    cpf: string;
    count: number;
    clients: Array<{
      id: string;
      nome: string;
      createdAt: Date;
    }>;
  }>;
}> {
  try {
    
    const clientes = await clienteService.getAllClientes();
    const clientesPorCPF = new Map<string, typeof clientes>();
    
    clientes.forEach(cliente => {
      if (!clientesPorCPF.has(cliente.cpf)) {
        clientesPorCPF.set(cliente.cpf, []);
      }
      clientesPorCPF.get(cliente.cpf)!.push(cliente);
    });

    const duplicatedCPFs = Array.from(clientesPorCPF.entries())
      .filter(([, clientesComMesmoCPF]) => clientesComMesmoCPF.length > 1)
      .map(([cpf, clientesComMesmoCPF]) => ({
        cpf,
        count: clientesComMesmoCPF.length,
        clients: clientesComMesmoCPF.map(cliente => ({
          id: cliente.id,
          nome: cliente.nome,
          createdAt: cliente.createdAt
        })).sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
      }));

    const result = {
      totalClients: clientes.length,
      uniqueCPFs: clientesPorCPF.size,
      duplicatedCPFs
    };

    return result;

  } catch (error) {
    console.error(`❌ Erro na análise: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
    throw error;
  }
}
