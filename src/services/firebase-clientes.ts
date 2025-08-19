import {
  collection,
  doc,
  getDocs,
  getDoc,
  query,
  orderBy,
  Timestamp,
  where,
  runTransaction,
  deleteDoc
} from "firebase/firestore";
import { comprovantesService } from "./firebase-comprovantes";
import { db, auth } from "@/firebase";
import { userService } from "./firebase-users";
import type { Cliente } from "@/types/cliente";

const COLLECTION_NAME = "clientes";

// Função auxiliar para obter o nome do usuário atual
async function getCurrentUserName(): Promise<string> {
  try {
    if (!auth.currentUser) {
      return "sistema";
    }

    const userData = await userService.getUserById(auth.currentUser.uid);
    return userData?.nome || auth.currentUser.email || "sistema";
  } catch (error) {
    console.error("Erro ao obter nome do usuário:", error);
    return auth.currentUser?.email || "sistema";
  }
}

// Interface para dados do Firebase
interface FirebaseClienteData {
  nome: string;
  cpf: string;
  telefone: string;
  construtora: string;
  createdBy: string;
  updatedBy: string;
  agua: number;
  cartaoCredito: number;
  chequeEspecial: number;
  condominio: number;
  iptu: number;
  matricula: number;
  prestacaoHabitacional: number;
  procuracao: number;
  saldoDevedorCaixa: number;
  saldoDevedorConstrutora: number;
  diverso1: number;
  diverso2: number;
  diverso3: number;
  comissaoImobiliaria: number;
  itbi: number;
  taxaVista: number;
  taxaCaixa: number;
  registroImoveis: number;
  rcpm: number;
  diverso4: number;
  diverso5: number;
  diverso6: number;
  custoTotal: number;
  // Campos de lucro comentados - substituídos por valorVenda
  // lucroPercentualDesejado: number;
  // lucroValorDesejado: number;
  // precoVenda: number;
  valorVenda: number;
  lucroValor: number; // Valor Final substituído por Lucro em Valor
  comprovantes?: Record<string, string>;
  pagadores?: Record<string, string>;
  camposCustomizados?: Array<{
    id: string;
    nome: string;
    valor: number;
    pagador: string;
    categoria: string;
  }>;
  createdAt?: { toDate(): Date };
  updatedAt?: { toDate(): Date };
}

// Converte dados do Firebase para o tipo Cliente
function convertFirebaseToCliente(id: string, data: FirebaseClienteData): Cliente {
  return {
    id,
    nome: data.nome,
    cpf: data.cpf,
    telefone: data.telefone,
    construtora: data.construtora,
    createdAt: data.createdAt?.toDate() || new Date(),
    updatedAt: data.updatedAt?.toDate() || new Date(),
    createdBy: data.createdBy,
    updatedBy: data.updatedBy,
    agua: data.agua,
    cartaoCredito: data.cartaoCredito,
    chequeEspecial: data.chequeEspecial,
    condominio: data.condominio,
    iptu: data.iptu,
    matricula: data.matricula,
    prestacaoHabitacional: data.prestacaoHabitacional,
    procuracao: data.procuracao,
    saldoDevedorCaixa: data.saldoDevedorCaixa,
    saldoDevedorConstrutora: data.saldoDevedorConstrutora,
    comissaoImobiliaria: data.comissaoImobiliaria,
    itbi: data.itbi,
    taxaVista: data.taxaVista,
    taxaCaixa: data.taxaCaixa,
    registroImoveis: data.registroImoveis,
    rcpm: data.rcpm,
    custoTotal: data.custoTotal,
    // Campos de lucro comentados - substituídos por valorVenda
    // lucroPercentualDesejado: data.lucroPercentualDesejado,
    // lucroValorDesejado: data.lucroValorDesejado,
    // precoVenda: data.precoVenda,
    valorVenda: data.valorVenda || 0,
    lucroValor: data.lucroValor || 0, // Valor Final substituído por Lucro em Valor
    comprovantes: data.comprovantes,
    pagadores: data.pagadores as Cliente['pagadores'],
    camposCustomizados: data.camposCustomizados?.map(campo => ({
      id: campo.id,
      nome: campo.nome,
      valor: campo.valor,
      pagador: campo.pagador as "imobiliaria" | "construtora" | "corretor" | "cliente" | "",
      categoria: campo.categoria as 'processo' | 'venda'
    }))
  };
}

// Converte Cliente para dados do Firebase
function convertClienteToFirebase(cliente: Omit<Cliente, "id">) {
  return {
    nome: cliente.nome,
    cpf: cliente.cpf,
    telefone: cliente.telefone,
    construtora: cliente.construtora,
    createdBy: cliente.createdBy,
    updatedBy: cliente.updatedBy,
    agua: cliente.agua,
    cartaoCredito: cliente.cartaoCredito,
    chequeEspecial: cliente.chequeEspecial,
    condominio: cliente.condominio,
    iptu: cliente.iptu,
    matricula: cliente.matricula,
    prestacaoHabitacional: cliente.prestacaoHabitacional,
    procuracao: cliente.procuracao,
    saldoDevedorCaixa: cliente.saldoDevedorCaixa,
    saldoDevedorConstrutora: cliente.saldoDevedorConstrutora,
    comissaoImobiliaria: cliente.comissaoImobiliaria,
    itbi: cliente.itbi,
    taxaVista: cliente.taxaVista,
    taxaCaixa: cliente.taxaCaixa,
    registroImoveis: cliente.registroImoveis,
    rcpm: cliente.rcpm,
    custoTotal: cliente.custoTotal,
    // Campos de lucro comentados - substituídos por valorVenda
    // lucroPercentualDesejado: cliente.lucroPercentualDesejado,
    // lucroValorDesejado: cliente.lucroValorDesejado,
    // precoVenda: cliente.precoVenda,
    valorVenda: cliente.valorVenda,
    lucroValor: cliente.lucroValor, // Valor Final substituído por Lucro em Valor
    comprovantes: cliente.comprovantes,
    // Filtrar valores undefined dos pagadores
    pagadores: cliente.pagadores ? Object.fromEntries(
      Object.entries(cliente.pagadores).filter(([, value]) => value !== undefined)
    ) : {},
    // Incluir campos customizados
    camposCustomizados: cliente.camposCustomizados || [],
    createdAt: cliente.createdAt instanceof Date ? Timestamp.fromDate(cliente.createdAt) : Timestamp.now(),
    updatedAt: cliente.updatedAt instanceof Date ? Timestamp.fromDate(cliente.updatedAt) : Timestamp.now()
  };
}

// Interface para dados do histórico
interface ClienteHistorico {
  id?: string;
  [key: string]: unknown;
  createdBy: string;
  updatedAt: Date;
  createdAt?: Date;
  isInitialRecord?: boolean; // Flag para identificar o registro inicial
}

export const clienteService = {
  // Buscar todos os clientes
  async getAllClientes(): Promise<Cliente[]> {
    try {
      const q = query(collection(db, COLLECTION_NAME), orderBy("createdAt", "desc"));
      const querySnapshot = await getDocs(q);

      return querySnapshot.docs.map(doc =>
        convertFirebaseToCliente(doc.id, doc.data() as FirebaseClienteData)
      );
    } catch (error) {
      console.error("Erro ao buscar clientes:", error);
      throw new Error("Falha ao carregar clientes");
    }
  },

  // Buscar cliente por ID
  async getClienteById(id: string): Promise<Cliente | null> {
    try {
      const docRef = doc(db, COLLECTION_NAME, id);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        return convertFirebaseToCliente(docSnap.id, docSnap.data() as FirebaseClienteData);
      }

      return null;
    } catch (error) {
      console.error("Erro ao buscar cliente:", error);
      throw new Error("Falha ao carregar cliente");
    }
  },

  // Buscar cliente por nome
  async getClienteByNome(nome: string): Promise<Cliente | null> {
    try {
      const q = query(collection(db, COLLECTION_NAME), where("nome", "==", nome));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const doc = querySnapshot.docs[0];
        return convertFirebaseToCliente(doc.id, doc.data() as FirebaseClienteData);
      }

      return null;
    } catch (error) {
      console.error("Erro ao buscar cliente por nome:", error);
      throw new Error("Falha ao carregar cliente");
    }
  },

  // Buscar clientes por CPF
  async getClienteByCpf(cpf: string): Promise<Cliente | null> {
    try {
      const q = query(collection(db, COLLECTION_NAME), where("cpf", "==", cpf));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const doc = querySnapshot.docs[0];
        return convertFirebaseToCliente(doc.id, doc.data() as FirebaseClienteData);
      }

      return null;
    } catch (error) {
      console.error("Erro ao buscar cliente por CPF:", error);
      throw new Error("Falha ao carregar cliente");
    }
  },

  // Adicionar novo cliente
  async addCliente(clienteData: Omit<Cliente, "id" | "createdAt" | "updatedAt">): Promise<Cliente> {
    try {
      // Usar transação para evitar condições de corrida
      return await runTransaction(db, async (transaction) => {
        // Verificar se CPF já existe dentro da transação
        const cpfQuery = query(collection(db, COLLECTION_NAME), where("cpf", "==", clienteData.cpf));
        const cpfSnapshot = await getDocs(cpfQuery);

        if (!cpfSnapshot.empty) {
          throw new Error("CPF já está cadastrado");
        }

        // Criar documento de referência para CPF (para prevenir duplicatas)
        const cpfDocRef = doc(db, "cpf_references", clienteData.cpf.toString());
        const cpfDocSnap = await transaction.get(cpfDocRef);

        if (cpfDocSnap.exists()) {
          throw new Error("CPF já está cadastrado");
        }

        const now = new Date();
        const currentUserName = await getCurrentUserName();

        const newCliente = {
          ...clienteData,
          createdAt: now,
          updatedAt: now,
          createdBy: currentUserName,
          updatedBy: currentUserName
        };

        // Criar o cliente
        const clienteRef = doc(collection(db, COLLECTION_NAME));
        transaction.set(clienteRef, convertClienteToFirebase(newCliente));

        // Criar o primeiro registro do histórico com todos os dados iniciais
        const historicoRef = collection(db, COLLECTION_NAME, clienteRef.id, "historico");
        const historicoInicial = {
          // Todos os dados do cliente na criação
          nome: newCliente.nome,
          cpf: newCliente.cpf,
          telefone: newCliente.telefone,
          construtora: newCliente.construtora,
          agua: newCliente.agua,
          cartaoCredito: newCliente.cartaoCredito,
          chequeEspecial: newCliente.chequeEspecial,
          condominio: newCliente.condominio,
          iptu: newCliente.iptu,
          matricula: newCliente.matricula,
          prestacaoHabitacional: newCliente.prestacaoHabitacional,
          procuracao: newCliente.procuracao,
          saldoDevedorCaixa: newCliente.saldoDevedorCaixa,
          saldoDevedorConstrutora: newCliente.saldoDevedorConstrutora,
          comissaoImobiliaria: newCliente.comissaoImobiliaria,
          itbi: newCliente.itbi,
          taxaVista: newCliente.taxaVista,
          taxaCaixa: newCliente.taxaCaixa,
          registroImoveis: newCliente.registroImoveis,
          rcpm: newCliente.rcpm,
          custoTotal: newCliente.custoTotal,
          // Campos de lucro comentados - substituídos por valorVenda
          // lucroPercentualDesejado: newCliente.lucroPercentualDesejado,
          // lucroValorDesejado: newCliente.lucroValorDesejado,
          // lucroValor: newCliente.lucroValor,
          // precoVenda: newCliente.precoVenda,
          valorVenda: newCliente.valorVenda,
          lucroValor: newCliente.lucroValor, // Valor Final substituído por Lucro em Valor
          // Filtrar valores undefined dos pagadores no histórico
          pagadores: newCliente.pagadores ? Object.fromEntries(
            Object.entries(newCliente.pagadores).filter(([, value]) => value !== undefined)
          ) : {},
          comprovantes: newCliente.comprovantes || {},
          // Incluir campos customizados no histórico
          camposCustomizados: newCliente.camposCustomizados || [],
          // Metadados do histórico
          createdBy: currentUserName,
          updatedAt: now, // Data original de criação
          createdAt: Timestamp.now(), // Quando este registro de histórico foi criado
          isInitialRecord: true // Flag para identificar que é o registro inicial
        };

        transaction.set(doc(historicoRef), historicoInicial);

        // Criar referência do CPF para prevenir duplicatas futuras
        transaction.set(cpfDocRef, {
          clienteId: clienteRef.id,
          cpf: clienteData.cpf,
          createdAt: Timestamp.now()
        });

        return {
          id: clienteRef.id,
          ...newCliente
        };
      });
    } catch (error) {
      console.error("Erro ao adicionar cliente:", error);
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Falha ao adicionar cliente");
    }
  },

  // Método auxiliar para atualizar apenas comprovantes (usado durante a criação)
  async updateClienteComprovantes(id: string, comprovantes: Record<string, string>): Promise<void> {
    try {
      await runTransaction(db, async (transaction) => {
        const docRef = doc(db, COLLECTION_NAME, id);
        const docSnap = await transaction.get(docRef);

        if (!docSnap.exists()) {
          throw new Error("Cliente não encontrado");
        }

        const currentData = convertFirebaseToCliente(docSnap.id, docSnap.data() as FirebaseClienteData);
        const currentUserName = await getCurrentUserName();

        // Verificar se é a primeira vez que comprovantes estão sendo adicionados
        const hadNoAttachments = !currentData.comprovantes || Object.keys(currentData.comprovantes).length === 0;
        const isFirstTimeAdding = hadNoAttachments && Object.keys(comprovantes).length > 0;

        // Se é a primeira vez adicionando comprovantes, atualizar o histórico inicial
        if (isFirstTimeAdding) {
          // Atualizar o cliente
          transaction.update(docRef, {
            comprovantes,
            updatedAt: Timestamp.now(),
            updatedBy: currentUserName
          });

          // Atualizar o registro inicial do histórico para incluir os comprovantes
          const historicoRef = collection(db, COLLECTION_NAME, id, "historico");
          const historicoQuery = query(historicoRef, where("isInitialRecord", "==", true));
          const historicoSnapshot = await getDocs(historicoQuery);

          if (!historicoSnapshot.empty) {
            const historicoDoc = historicoSnapshot.docs[0];
            transaction.update(historicoDoc.ref, {
              comprovantes,
              updatedAt: currentData.updatedAt // Manter a data original de criação
            });
          }
        } else {
          // Se não é a primeira vez ou já tem comprovantes, usar o método normal de atualização
          return this.updateCliente(id, { comprovantes });
        }
      });
    } catch (error) {
      console.error("Erro ao atualizar comprovantes do cliente:", error);
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Falha ao atualizar comprovantes do cliente");
    }
  },

  // Atualizar cliente
  async updateCliente(id: string, clienteData: Partial<Omit<Cliente, "id" | "createdAt">>): Promise<void> {
    try {
      // Limpar valores undefined dos dados de entrada
      const cleanedClienteData = Object.fromEntries(
        Object.entries(clienteData).filter(([, value]) => value !== undefined)
      ) as Partial<Omit<Cliente, "id" | "createdAt">>;

      // Verificar se CPF está sendo atualizado e se já existe
      if (cleanedClienteData.cpf) {
        const existingCliente = await this.getClienteByCpf(cleanedClienteData.cpf);
        if (existingCliente && existingCliente.id !== id) {
          throw new Error("CPF já está cadastrado");
        }
      }

      // Usar transação para garantir consistência
      await runTransaction(db, async (transaction) => {
        const docRef = doc(db, COLLECTION_NAME, id);
        const docSnap = await transaction.get(docRef);

        if (!docSnap.exists()) {
          throw new Error("Cliente não encontrado");
        }

        const currentData = convertFirebaseToCliente(docSnap.id, docSnap.data() as FirebaseClienteData);

        // Identificar campos que foram alterados
        const changedFields = Object.keys(cleanedClienteData).filter(
          key => cleanedClienteData[key as keyof typeof cleanedClienteData] !== currentData[key as keyof Cliente]
        );

        if (changedFields.length === 0) {
          return; // Nenhuma alteração real
        }

        // Obter nome do usuário atual
        const currentUserName = await getCurrentUserName();

        // Criar dados para o histórico com valores anteriores dos campos alterados
        const historicoData: ClienteHistorico = {
          createdBy: currentUserName, // O usuário que está fazendo a edição atual
          updatedAt: currentData.updatedAt  // Quando foi a última atualização
        };

        // Adicionar valores anteriores dos campos alterados
        changedFields.forEach(field => {
          const value = currentData[field as keyof Cliente];

          // Tratamento especial para comprovantes - salvar apenas os que foram realmente alterados ou adicionados
          if (field === 'comprovantes') {
            const currentComprovantes = currentData.comprovantes || {};
            const newComprovantes = cleanedClienteData.comprovantes || {};
            const changedComprovantes: Record<string, string> = {};

            // Verificar comprovantes que foram alterados (já existiam e mudaram)
            Object.keys(currentComprovantes).forEach(key => {
              const currentValue = currentComprovantes[key as keyof typeof currentComprovantes];
              const newValue = newComprovantes[key as keyof typeof newComprovantes];

              if (newValue !== currentValue && currentValue !== undefined) {
                changedComprovantes[key] = currentValue;
              }
            });

            // Verificar comprovantes novos (não existiam antes e agora existem)
            Object.keys(newComprovantes).forEach(key => {
              const currentValue = currentComprovantes[key as keyof typeof currentComprovantes];
              const newValue = newComprovantes[key as keyof typeof newComprovantes];

              // Se não existia antes e agora existe, marcar como "novo"
              if (!currentValue && newValue) {
                changedComprovantes[key] = "NOVO"; // Indicador de que é um comprovante novo
              }
            });

            // Apenas salvar no histórico se houver comprovantes alterados ou novos
            if (Object.keys(changedComprovantes).length > 0) {
              historicoData.comprovantes = changedComprovantes;
            }
          } else if (field === 'pagadores') {
            // Tratamento especial para pagadores - filtrar valores undefined
            if (value && typeof value === 'object') {
              const filteredPagadores = Object.fromEntries(
                Object.entries(value).filter(([, pagadorValue]) => pagadorValue !== undefined)
              );
              if (Object.keys(filteredPagadores).length > 0) {
                historicoData[field] = filteredPagadores;
              }
            }
          } else {
            // Para outros campos, salvar o valor anterior normalmente
            if (value !== undefined) {
              historicoData[field] = value;
            }
          }
        });

        // Criar entrada no histórico - filtrar valores undefined
        const historicoRef = collection(db, COLLECTION_NAME, id, "historico");
        const historicoToSave = Object.fromEntries(
          Object.entries({
            ...historicoData,
            createdAt: Timestamp.now() // Quando este histórico foi criado
          }).filter(([, value]) => value !== undefined)
        );

        await transaction.set(doc(historicoRef), historicoToSave);

        // Atualizar o documento principal
        // Remover valores undefined para evitar erro do Firestore
        const cleanedData = Object.fromEntries(
          Object.entries({
            ...cleanedClienteData,
            updatedAt: Timestamp.now(),
            updatedBy: currentUserName
          }).filter(([, value]) => value !== undefined)
        );

        transaction.update(docRef, cleanedData);
      });

    } catch (error) {
      console.error("Erro ao atualizar cliente:", error);
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Falha ao atualizar cliente");
    }
  },

  // Deletar cliente
  async deleteCliente(id: string): Promise<void> {
    try {
      // 1. Buscar dados do cliente
      const docRef = doc(db, COLLECTION_NAME, id);
      const docSnap = await getDoc(docRef);
      if (!docSnap.exists()) {
        throw new Error("Cliente não encontrado");
      }
      const clienteData = docSnap.data() as FirebaseClienteData;

      // 2. Deletar todos os arquivos do cliente (não apenas os referenciados)
      try {
        await comprovantesService.deleteAllClienteFiles(id);
      } catch (e) {
        console.error('Erro ao deletar arquivos do storage:', e);
        // Continuar mesmo se houver erro na deleção dos arquivos
      }

      // 3. Deletar todos os documentos da subcoleção historico
      const historicoRef = collection(db, COLLECTION_NAME, id, "historico");
      const historicoSnap = await getDocs(historicoRef);
      if (!historicoSnap.empty) {
        const deleteHistoricoDocs = historicoSnap.docs.map(doc => deleteDoc(doc.ref));
        await Promise.all(deleteHistoricoDocs);
      }

      // 4. Deletar cliente e referência do CPF
      await runTransaction(db, async (transaction) => {
        const docSnapCheck = await transaction.get(docRef);
        if (!docSnapCheck.exists()) {
          throw new Error("Cliente não encontrado");
        }
        transaction.delete(docRef);
        const cpfDocRef = doc(db, "cpf_references", clienteData.cpf.toString());
        transaction.delete(cpfDocRef);
      });
    } catch (error) {
      console.error("Erro ao deletar cliente:", error);
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Falha ao deletar cliente");
    }
  },

  // Buscar clientes por construtora
  async getClientesByConstrutora(construtora: string): Promise<Cliente[]> {
    try {
      const q = query(
        collection(db, COLLECTION_NAME),
        where("construtora", "==", construtora),
        orderBy("createdAt", "desc")
      );
      const querySnapshot = await getDocs(q);

      return querySnapshot.docs.map(doc =>
        convertFirebaseToCliente(doc.id, doc.data() as FirebaseClienteData)
      );
    } catch (error) {
      console.error("Erro ao buscar clientes por construtora:", error);
      throw new Error("Falha ao carregar clientes");
    }
  },

  // Buscar histórico de um cliente
  async getClienteHistorico(clienteId: string): Promise<ClienteHistorico[]> {
    try {
      const historicoRef = collection(db, COLLECTION_NAME, clienteId, "historico");
      const q = query(historicoRef, orderBy("createdAt", "desc"));
      const querySnapshot = await getDocs(q);

      const historico = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
        isInitialRecord: doc.data().isInitialRecord || false
      })) as ClienteHistorico[];

      // Separar registro inicial dos demais e ordenar
      const registroInicial = historico.find(h => h.isInitialRecord);
      const atualizacoes = historico.filter(h => !h.isInitialRecord);

      // Retornar atualizações primeiro (mais recentes primeiro) e registro inicial por último
      return [...atualizacoes, ...(registroInicial ? [registroInicial] : [])];
    } catch (error) {
      console.error("Erro ao buscar histórico do cliente:", error);
      throw new Error("Falha ao carregar histórico do cliente");
    }
  }
};
