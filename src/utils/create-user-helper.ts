/**
 * Script helper para criar usuários
 * 
 * Use este script quando criar um usuário no Firebase Auth
 * 
 * INSTRUÇÕES:
 * 1. Vá no Firebase Console > Authentication
 * 2. Copie o UID do usuário criado
 * 3. Execute este script no console do browser
 */

import { userService } from '../services/firebase-users';

export async function createUserInFirestore(
  uid: string, 
  userData: {
    email: string;
    nome: string;
    role: "administrador" | "gerente" | "financeiro";
  }
) {
  try {
    await userService.addUserWithCustomId(uid, {
      ...userData,
      status: true,
      isFirstLogin: true
    });
  } catch (error) {
    console.error('❌ Erro ao criar usuário no Firestore:', error);
    throw error;
  }
}

// FUNÇÃO PARA DELETAR USUÁRIO (com limpeza de histórico)
export async function deleteUserWithCleanup(userId: string, cleanReferences: boolean = false) {
  try {
    await userService.deleteUser(userId, { cleanClientReferences: cleanReferences });
  } catch (error) {
    console.error('❌ Erro ao deletar usuário:', error);
    throw error;
  }
}

// 🚀 SCRIPT RÁPIDO - Cole isso no console do browser:
/*

// CRIAR USUÁRIO:
await window.createUserInFirestore("SEU_UID_AQUI", {
  email: "admin@example.com", 
  nome: "Administrador",
  role: "administrador"
});

// DELETAR USUÁRIO (preservando referências para auditoria):
await window.deleteUserWithCleanup("USER_ID_AQUI");

// DELETAR USUÁRIO (limpeza completa, remove referências):
await window.deleteUserWithCleanup("USER_ID_AQUI", true);

*/

// Expor funções globalmente para facilitar uso no console
declare global {
  interface Window {
    createUserInFirestore: typeof createUserInFirestore;
    deleteUserWithCleanup: typeof deleteUserWithCleanup;
  }
}

if (typeof window !== 'undefined') {
  window.createUserInFirestore = createUserInFirestore;
  window.deleteUserWithCleanup = deleteUserWithCleanup;
}
