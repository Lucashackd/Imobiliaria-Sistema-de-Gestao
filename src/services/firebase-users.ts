import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  addDoc, 
  setDoc,
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  Timestamp
} from "firebase/firestore";
import { db } from "@/firebase";
import type { User } from "@/types/auth";

const COLLECTION_NAME = "usuarios";

// Interface para dados do Firebase
interface FirebaseUserData {
  email: string;
  nome: string;
  role: "administrador" | "gerente" | "financeiro";
  isFirstLogin?: boolean;
  status: boolean;
  createdAt?: { toDate(): Date };
  updatedAt?: { toDate(): Date };
}

// Converte dados do Firebase para o tipo User
function convertFirebaseToUser(id: string, data: FirebaseUserData): User {
  return {
    id,
    email: data.email,
    nome: data.nome,
    role: data.role,
    isFirstLogin: data.isFirstLogin,
    status: data.status,
    createdAt: data.createdAt?.toDate() || new Date(),
    updatedAt: data.updatedAt?.toDate() || new Date()
  };
}

// Converte User para dados do Firebase
function convertUserToFirebase(user: Omit<User, "id">) {
  return {
    email: user.email,
    nome: user.nome,
    role: user.role,
    isFirstLogin: user.isFirstLogin,
    status: user.status,
    createdAt: user.createdAt instanceof Date ? Timestamp.fromDate(user.createdAt) : Timestamp.now(),
    updatedAt: Timestamp.now()
  };
}

export const userService = {
  // Buscar todos os usuários
  async getAllUsers(): Promise<User[]> {
    try {
      const q = query(collection(db, COLLECTION_NAME), orderBy("createdAt", "desc"));
      const querySnapshot = await getDocs(q);
      
      return querySnapshot.docs.map(doc => 
        convertFirebaseToUser(doc.id, doc.data() as FirebaseUserData)
      );
    } catch (error) {
      console.error("Erro ao buscar usuários:", error);
      throw new Error("Falha ao carregar usuários");
    }
  },

  // Buscar usuário por ID
  async getUserById(id: string): Promise<User | null> {
    try {
      const docRef = doc(db, COLLECTION_NAME, id);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return convertFirebaseToUser(docSnap.id, docSnap.data() as FirebaseUserData);
      }
      
      return null;
    } catch (error) {
      console.error("Erro ao buscar usuário:", error);
      throw new Error("Falha ao carregar usuário");
    }
  },

  // Buscar usuário por email
  async getUserByEmail(email: string): Promise<User | null> {
    try {
      const q = query(collection(db, COLLECTION_NAME), where("email", "==", email));
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        const doc = querySnapshot.docs[0];
        return convertFirebaseToUser(doc.id, doc.data() as FirebaseUserData);
      }
      
      return null;
    } catch (error) {
      console.error("Erro ao buscar usuário por email:", error);
      throw new Error("Falha ao carregar usuário");
    }
  },

  // Adicionar novo usuário
  async addUser(userData: Omit<User, "id" | "createdAt" | "updatedAt">): Promise<User> {
    try {
      // Verificar se email já existe
      const existingUser = await this.getUserByEmail(userData.email);
      if (existingUser) {
        throw new Error("Email já está em uso");
      }

      const newUser = {
        ...userData,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const docRef = await addDoc(collection(db, COLLECTION_NAME), convertUserToFirebase(newUser));
      
      return {
        id: docRef.id,
        ...newUser
      };
    } catch (error) {
      console.error("Erro ao adicionar usuário:", error);
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Falha ao adicionar usuário");
    }
  },

  // Adicionar usuário com ID customizado (para sync com Firebase Auth)
  async addUserWithCustomId(
    customId: string, 
    userData: Omit<User, "id" | "createdAt" | "updatedAt">
  ): Promise<User> {
    try {
      // Verificar se usuário com este ID já existe
      const existingUser = await this.getUserById(customId);
      if (existingUser) {
        throw new Error("Usuário com este ID já existe");
      }

      // Verificar se email já existe
      const existingEmailUser = await this.getUserByEmail(userData.email);
      if (existingEmailUser) {
        throw new Error("Email já está em uso");
      }

      const newUser = {
        ...userData,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      // Usar setDoc para definir ID customizado
      const docRef = doc(db, COLLECTION_NAME, customId);
      await setDoc(docRef, convertUserToFirebase(newUser));
      
      return {
        id: customId,
        ...newUser
      };
    } catch (error) {
      console.error("Erro ao adicionar usuário com ID customizado:", error);
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Falha ao adicionar usuário");
    }
  },

  // Atualizar usuário
  async updateUser(id: string, userData: Partial<Omit<User, "id" | "createdAt">>): Promise<void> {
    try {
      const docRef = doc(db, COLLECTION_NAME, id);
      
      // Se está atualizando email, verificar se não existe
      if (userData.email) {
        const existingUser = await this.getUserByEmail(userData.email);
        if (existingUser && existingUser.id !== id) {
          throw new Error("Email já está em uso");
        }
      }

      const updateData = {
        ...userData,
        updatedAt: Timestamp.now()
      };

      await updateDoc(docRef, updateData);
    } catch (error) {
      console.error("Erro ao atualizar usuário:", error);
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Falha ao atualizar usuário");
    }
  },

  // Desativa o usuário do sistema
  async disableUser(userId: string): Promise<void> {
    try {    
      // Tornar o status do usuário para false, desativando-o
      await updateDoc(doc(db, COLLECTION_NAME, userId), { status: false });
    } catch (error) {
      console.error('Erro ao desativar usuário:', error);
      throw error;
    }
  },

// Excluir usuário e todo seu histórico em cascata
async deleteUser(userId: string, options?: {
  cleanClientReferences?: boolean; // default: false (preserva para auditoria)
}): Promise<void> {
  try {
    // 1. Deletar todas as subcoleções do usuário
    await this.deleteUserSubcollections(userId);
    
    // 2. Opcionalmente limpar referências em clientes
    if (options?.cleanClientReferences) {
      await this.cleanUserReferencesInClientes(userId);
    }
    
    // 3. Excluir o usuário do firestore
    await deleteDoc(doc(db, COLLECTION_NAME, userId));
    
  } catch (error) {
    console.error('Erro ao desativar usuário:', error);
    throw error;
  }
},

  // Função para deletar subcoleções do usuário
  async deleteUserSubcollections(userId: string): Promise<void> {
    try {
      // Lista de possíveis subcoleções que um usuário pode ter
      const subcollections = ['historico', 'configuracoes', 'sessoes'];
      
      for (const subcollectionName of subcollections) {
        await this.deleteSubcollection(userId, subcollectionName);
      }
    } catch (error) {
      console.error("Erro ao deletar subcoleções do usuário:", error);
      // Não falhar a exclusão por causa disso - apenas logar o erro
    }
  },

  // Função auxiliar para deletar uma subcoleção específica
  async deleteSubcollection(documentId: string, subcollectionName: string): Promise<void> {
    try {
      const subcollectionRef = collection(db, COLLECTION_NAME, documentId, subcollectionName);
      const snapshot = await getDocs(subcollectionRef);
      
      if (!snapshot.empty) {
        const deletePromises = snapshot.docs.map(doc => deleteDoc(doc.ref));
        await Promise.all(deletePromises);
      }
    } catch (error) {
      console.error(`Erro ao deletar subcoleção '${subcollectionName}':`, error);
      // Continuar mesmo se houver erro - pode não existir a subcoleção
    }
  },

  // Função auxiliar para limpar referências do usuário em clientes (opcional)
  async cleanUserReferencesInClientes(userId: string): Promise<void> {
    try {
      const clientesRef = collection(db, "clientes");
      
      // Buscar clientes criados ou atualizados por este usuário
      const createdByQuery = query(clientesRef, where("createdBy", "==", userId));
      const updatedByQuery = query(clientesRef, where("updatedBy", "==", userId));
      
      const [createdBySnapshot, updatedBySnapshot] = await Promise.all([
        getDocs(createdByQuery),
        getDocs(updatedByQuery)
      ]);

      const updatePromises: Promise<void>[] = [];

      // Atualizar clientes onde o usuário é o criador
      createdBySnapshot.forEach((clienteDoc) => {
        const updatePromise = updateDoc(clienteDoc.ref, {
          createdBy: "[Usuário deletado]"
        });
        updatePromises.push(updatePromise);
      });

      // Atualizar clientes onde o usuário fez a última atualização
      updatedBySnapshot.forEach((clienteDoc) => {
        // Evitar duplicatas se o usuário for tanto criador quanto último atualizador
        if (!createdBySnapshot.docs.some(doc => doc.id === clienteDoc.id)) {
          const updatePromise = updateDoc(clienteDoc.ref, {
            updatedBy: "[Usuário deletado]"
          });
          updatePromises.push(updatePromise);
        }
      });

      await Promise.all(updatePromises);
    } catch (error) {
      console.error("Erro ao limpar referências do usuário:", error);
      // Não falhar a exclusão por causa disso - apenas logar o erro
    }
  },

  async activateUser(userId: string): Promise<void> {
    try {
      const userRef = doc(db, COLLECTION_NAME, userId);
      await updateDoc(userRef, { status: true });
    } catch (error) {
      console.error("Erro ao ativar usuário:", error);
      throw error;
    }
  }
};
