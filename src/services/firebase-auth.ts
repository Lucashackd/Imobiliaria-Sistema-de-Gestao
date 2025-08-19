import { 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  updatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
  sendPasswordResetEmail,
  type User as FirebaseUser,
  type AuthError
} from "firebase/auth";
import { auth } from "@/firebase";
import { userService } from "./firebase-users";
import type { User } from "@/types/auth";

class AuthService {
  /**
   * Realiza login com email e senha
   */
  async login(email: string, password: string): Promise<{ success: boolean; user?: User; error?: string }> {
    try {
      // 1. Autenticar no Firebase Auth
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;

      // 2. Buscar dados completos do usuário no Firestore
      try {
        const userData = await userService.getUserById(firebaseUser.uid);
        
        if (!userData) {
          // Usuário existe no Auth mas não no Firestore
          await signOut(auth); // Logout para manter consistência
          return {
            success: false,
            error: "Usuário não encontrado no sistema. Entre em contato com o administrador."
          };
        } else if (!userData.status) {
          // Usuário está inativo
          await signOut(auth); // Logout para manter consistência
          return {
            success: false,
            error: "Esta conta foi desabilitada. Entre em contato com o administrador."
          };
        }

        return {
          success: true,
          user: userData
        };
      } catch {
        // Erro ao buscar dados no Firestore
        await signOut(auth); // Logout para manter consistência
        return {
          success: false,
          error: "Erro ao carregar dados do usuário. Tente novamente."
        };
      }
    } catch (error) {
      const authError = error as AuthError;
      
      // Traduzir erros do Firebase para mensagens amigáveis
      let errorMessage = "Erro desconhecido. Tente novamente.";
      
      switch (authError.code) {
        case "auth/user-not-found":
        case "auth/wrong-password":
        case "auth/invalid-credential":
          errorMessage = "Email ou senha incorretos.";
          break;
        case "auth/user-disabled":
          errorMessage = "Esta conta foi desabilitada.";
          break;
        case "auth/too-many-requests":
          errorMessage = "Muitas tentativas de login. Tente novamente mais tarde.";
          break;
        case "auth/network-request-failed":
          errorMessage = "Erro de conexão. Verifique sua internet.";
          break;
        case "auth/invalid-email":
          errorMessage = "Email inválido.";
          break;
        default:
          errorMessage = `Erro: ${authError.message}`;
      }

      return {
        success: false,
        error: errorMessage
      };
    }
  }

  /**
   * Realiza logout
   */
  async logout(): Promise<void> {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Erro ao fazer logout:", error);
      // Mesmo com erro, vamos limpar o estado local
    }
  }

  /**
   * Observa mudanças no estado de autenticação
   */
  onAuthStateChanged(callback: (user: User | null) => void): () => void {
    return onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          // Buscar dados completos no Firestore
          const userData = await userService.getUserById(firebaseUser.uid);
          callback(userData);
        } catch (error) {
          console.error("Erro ao buscar dados do usuário:", error);
          callback(null);
        }
      } else {
        callback(null);
      }
    });
  }

  /**
   * Obtém o usuário Firebase atualmente autenticado
   */
  getCurrentFirebaseUser(): FirebaseUser | null {
    return auth.currentUser;
  }

  /**
   * Cria um novo usuário no Firebase Authentication
   * Nota: Este método fará logout temporário do usuário atual
   */
  async createUserInAuth(email: string, password: string): Promise<{ success: boolean; uid?: string; error?: string }> {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const newUserUid = userCredential.user.uid;

      return {
        success: true,
        uid: newUserUid
      };
    } catch (error) {
      const authError = error as AuthError;
      
      let errorMessage = "Erro ao criar usuário.";
      
      switch (authError.code) {
        case "auth/email-already-in-use":
          errorMessage = "Este email já está sendo usado por outra conta.";
          break;
        case "auth/invalid-email":
          errorMessage = "Email inválido.";
          break;
        case "auth/weak-password":
          errorMessage = "A senha deve ter pelo menos 6 caracteres.";
          break;
        case "auth/network-request-failed":
          errorMessage = "Erro de conexão. Verifique sua internet.";
          break;
        default:
          errorMessage = `Erro: ${authError.message}`;
      }

      return {
        success: false,
        error: errorMessage
      };
    }
  }

  /**
   * Altera a senha do usuário após reautenticação
   */
  async changePassword(currentPassword: string, newPassword: string): Promise<{ success: boolean; error?: string }> {
    try {
      const user = auth.currentUser;
      
      if (!user) {
        return {
          success: false,
          error: "Usuário não autenticado."
        };
      }

      // 1. Reautenticar o usuário com a senha atual
      const credential = EmailAuthProvider.credential(user.email!, currentPassword);
      await reauthenticateWithCredential(user, credential);

      // 2. Atualizar a senha
      await updatePassword(user, newPassword);

      // 3. Marcar que não é mais o primeiro login no Firestore
      await userService.updateUser(user.uid, { isFirstLogin: false });

      return {
        success: true
      };
    } catch (error) {
      const authError = error as AuthError;
      
      let errorMessage = "Erro ao alterar senha.";
      
      switch (authError.code) {
        case "auth/wrong-password":
        case "auth/invalid-credential":
          errorMessage = "Senha atual incorreta.";
          break;
        case "auth/weak-password":
          errorMessage = "A nova senha deve ter pelo menos 6 caracteres.";
          break;
        case "auth/requires-recent-login":
          errorMessage = "Por segurança, faça login novamente antes de alterar a senha.";
          break;
        case "auth/network-request-failed":
          errorMessage = "Erro de conexão. Verifique sua internet.";
          break;
        default:
          errorMessage = `Erro: ${authError.message}`;
      }

      return {
        success: false,
        error: errorMessage
      };
    }
  }

  /**
   * Envia email de recuperação de senha
   */
  async sendPasswordResetEmail(email: string): Promise<{ success: boolean; error?: string }> {
    try {
      // Tentar enviar o email diretamente - o Firebase retornará erro específico se o usuário não existir
      await sendPasswordResetEmail(auth, email);
      return {
        success: true
      };
    } catch (error) {
      const authError = error as AuthError;
      
      let errorMessage = "Erro ao enviar email de recuperação.";
      
      switch (authError.code) {
        case "auth/user-not-found":
          errorMessage = "Não existe conta cadastrada com este email.";
          break;
        case "auth/invalid-email":
          errorMessage = "Email inválido.";
          break;
        case "auth/network-request-failed":
          errorMessage = "Erro de conexão. Verifique sua internet.";
          break;
        default:
          console.error("Erro no reset de senha:", authError);
          errorMessage = `Erro: ${authError.message}`;
      }

      return {
        success: false,
        error: errorMessage
      };
    }
  }
}

export const authService = new AuthService();
