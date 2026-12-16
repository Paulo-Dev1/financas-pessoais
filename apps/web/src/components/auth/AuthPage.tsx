import { FormEvent, useState } from 'react';
import { AuthForm, validateAuthForm } from './AuthForm';
import { Brand } from './Brand';
import { authApi, AuthApiError, type AuthUser } from '../../auth/authApi';
import type { AuthView, FormStatus } from './types';

type AuthPageProps = { view: AuthView; onChangeView: (view: AuthView) => void; onAuthenticated: (user: AuthUser) => void };

export function AuthPage({ view, onChangeView, onAuthenticated }: AuthPageProps) {
  const isRegister = view === 'register';
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<FormStatus>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);
    const validation = validateAuthForm(view, event);

    if (!validation.parsed.success) {
      setStatus({ type: 'error', message: validation.parsed.error.issues[0]?.message ?? 'Confira os dados informados.' });
      return;
    }

    setIsSubmitting(true);
    try {
      const user = validation.view === 'register'
        ? await authApi.register(validation.parsed.data)
        : await authApi.login(validation.parsed.data);
      onAuthenticated(user);
    } catch (error) {
      setIsSubmitting(false);
      const message = error instanceof AuthApiError && error.status === 401
        ? 'E-mail ou senha inválidos.'
        : error instanceof AuthApiError && error.status === 409
          ? 'Este e-mail já está cadastrado.'
          : error instanceof TypeError
            ? 'Não foi possível conectar à API. Tente novamente.'
            : 'Não foi possível concluir a autenticação. Tente novamente.';
      setStatus({ type: 'error', message });
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-light-surface px-4 py-8 text-light-on-surface sm:px-6 sm:py-12">
      <div className="flex w-full max-w-md flex-col gap-5 sm:gap-6">
        <Brand />
        <section aria-labelledby="authTitle" className="flex flex-col gap-5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-6 sm:gap-6 sm:p-8">
          <header>
            <h1 id="authTitle" className="font-headline text-headline-lg text-light-on-surface">{isRegister ? 'Criar sua conta' : 'Entrar na sua conta'}</h1>
            <p className="mt-1 font-body text-body-sm text-light-on-surface-variant sm:text-body-md">{isRegister ? 'Organize suas receitas e despesas manualmente em poucos segundos.' : 'Informe seu e-mail e senha para acompanhar suas receitas e despesas.'}</p>
          </header>
          <AuthForm view={view} isSubmitting={isSubmitting} status={status} onSubmit={handleSubmit} />
          <footer className="border-t border-light-outline-variant pt-4 text-center">
            <p className="font-body text-body-sm text-light-on-surface-variant sm:text-body-md">
              {isRegister ? 'Já tem uma conta?' : 'Ainda não tem uma conta?'}
              <button type="button" onClick={() => onChangeView(isRegister ? 'login' : 'register')} className="ml-1 font-label text-label-md text-light-primary hover:underline sm:text-label-lg">{isRegister ? 'Entrar' : 'Criar conta'}</button>
            </p>
          </footer>
        </section>
        <p className="text-center font-body text-body-sm text-light-on-surface-variant">Dados manuais • Sem conexão com bancos</p>
      </div>
    </main>
  );
}
