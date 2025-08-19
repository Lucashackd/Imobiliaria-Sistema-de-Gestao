import { initializeApp } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword, signOut } from "firebase/auth";

// Usar a mesma configuração do Firebase principal
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
};

// Criar uma segunda instância do Firebase para criar usuários
const adminApp = initializeApp(firebaseConfig, "admin-helper");
const adminAuth = getAuth(adminApp);

/**
 * Cria um usuário usando uma instância separada do Firebase Auth
 * para não afetar o usuário atualmente logado na instância principal
 */
export async function createUserWithoutAffectingCurrentSession(
  email: string, 
  password: string
): Promise<{ success: boolean; uid?: string; error?: string }> {
  try {
    // Criar usuário na instância administrativa
    const userCredential = await createUserWithEmailAndPassword(adminAuth, email, password);
    const newUser = userCredential.user;
    
    // Fazer logout imediatamente na instância administrativa
    // para não manter o usuário logado nesta instância
    await signOut(adminAuth);
    
    return {
      success: true,
      uid: newUser.uid
    };
  } catch (error) {
    const authError = error as { code?: string; message?: string };
    let errorMessage = "Erro desconhecido ao criar usuário.";
    
    switch (authError.code) {
      case "auth/email-already-in-use":
        errorMessage = "Este email já está em uso por outra conta.";
        break;
      case "auth/invalid-email":
        errorMessage = "Email inválido.";
        break;
      case "auth/operation-not-allowed":
        errorMessage = "Criação de conta desabilitada.";
        break;
      case "auth/weak-password":
        errorMessage = "A senha deve ter pelo menos 6 caracteres.";
        break;
      case "auth/network-request-failed":
        errorMessage = "Erro de conexão. Verifique sua internet.";
        break;
      default:
        errorMessage = `Erro: ${authError.message || "Desconhecido"}`;
    }

    return {
      success: false,
      error: errorMessage
    };
  }
}
