export interface User {
  // Dados pessoais
  id: string;
  email: string;
  nome: string;
  role: "administrador" | "gerente" | "financeiro";

  // Dados de controle
  createdAt: Date;
  updatedAt: Date;
  isFirstLogin?: boolean; // Flag para identificar primeiro login
  status: boolean;
}



export interface LoginCredentials {
  email: string;
  password: string;
}



export interface AuthResponse {
  user: User;
  token: string; //TODO: Verificar se será usado (uid?: string no type para firebase?)
}
