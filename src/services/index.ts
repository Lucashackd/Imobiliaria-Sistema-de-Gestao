// Serviços Firebase centralizados
export { userService } from './firebase-users';
export { clienteService } from './firebase-clientes';
export { authService } from './firebase-auth';
export { comprovantesService } from './firebase-comprovantes';

// Tipos para facilitar importação
export type { User } from '@/types/auth';
export type { Cliente } from '@/types/cliente';
