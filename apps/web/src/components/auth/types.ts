import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Informe um e-mail válido.'),
  password: z.string().min(8, 'A senha deve ter pelo menos 8 caracteres.'),
});

// A API atual cria contas somente com e-mail e senha.
export const registerSchema = loginSchema;

export type AuthView = 'login' | 'register';
export type FormStatus = { type: 'error' | 'info'; message: string } | null;
