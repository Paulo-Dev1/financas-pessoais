import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Informe um e-mail válido.'),
  password: z.string().min(8, 'A senha deve ter pelo menos 8 caracteres.'),
});

export const registerSchema = loginSchema.extend({
  name: z.string().trim().min(2, 'Informe seu nome completo.').max(100, 'O nome deve ter no máximo 100 caracteres.'),
  confirmPassword: z.string().min(8, 'Confirme sua senha.'),
}).refine((values) => values.password === values.confirmPassword, {
  message: 'As senhas não coincidem.',
  path: ['confirmPassword'],
});

export type AuthView = 'login' | 'register';
export type FormStatus = { type: 'error' | 'info'; message: string } | null;
