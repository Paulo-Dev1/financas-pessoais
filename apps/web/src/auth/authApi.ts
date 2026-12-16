import { z } from 'zod';

const userSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  email: z.email(),
});

const authResponseSchema = z.object({ user: userSchema });
const errorResponseSchema = z.object({ message: z.string() });

export type AuthUser = z.infer<typeof userSchema>;
export type Credentials = { email: string; password: string };
export type RegisterCredentials = Credentials & { name: string };

const configuredApiUrl = (import.meta as ImportMeta & { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL
  ?? 'http://localhost:3333';

export class AuthApiError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
    this.name = 'AuthApiError';
  }
}

// Centraliza as chamadas de autenticação e mantém o cookie de sessão no navegador.
export function createAuthApi(baseUrl: string, fetcher: typeof fetch = fetch) {
  async function request(path: string, init?: RequestInit): Promise<AuthUser> {
    const response = await fetcher(`${baseUrl}${path}`, {
      ...init,
      credentials: 'include',
      headers: {
        ...init?.headers,
        ...(init?.body ? { 'content-type': 'application/json' } : {}),
      },
    });

    if (!response.ok) {
      const body = errorResponseSchema.safeParse(await response.json().catch(() => null));
      throw new AuthApiError(response.status, body.success ? body.data.message : 'Não foi possível autenticar.');
    }

    const result = authResponseSchema.safeParse(await response.json());
    if (!result.success) {
      throw new Error('A API retornou uma resposta de autenticação inválida.');
    }

    return result.data.user;
  }

  return {
    register(credentials: RegisterCredentials) {
      return request('/auth/register', { method: 'POST', body: JSON.stringify(credentials) });
    },
    login(credentials: Credentials) {
      return request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) });
    },
    currentUser() {
      return request('/auth/me', { method: 'GET' });
    },
    async logout(): Promise<void> {
      const response = await fetcher(`${baseUrl}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });
      if (!response.ok) throw new AuthApiError(response.status, 'Não foi possível encerrar a sessão.');
    },
  };
}

export const authApi = createAuthApi(configuredApiUrl);
