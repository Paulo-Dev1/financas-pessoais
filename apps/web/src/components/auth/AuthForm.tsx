import { FormEvent } from 'react';
import { loginSchema, registerSchema, type AuthView, type FormStatus } from './types';
import { PasswordField } from './PasswordField';

type AuthFormProps = {
  view: AuthView;
  isSubmitting: boolean;
  status: FormStatus;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export function AuthForm({ view, isSubmitting, status, onSubmit }: AuthFormProps) {
  const isRegister = view === 'register';

  return (
    <form className="flex flex-col gap-3.5 sm:gap-4" onSubmit={onSubmit} noValidate>
      {isRegister ? (
        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-light-on-surface">Nome</span>
          <input name="name" type="text" required autoComplete="name" placeholder="Seu nome" className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md text-light-on-surface outline-none placeholder:text-light-placeholder focus:border-light-primary focus:ring-1 focus:ring-light-primary" />
        </label>
      ) : null}

      <label className="flex flex-col gap-1.5">
        <span className="font-label text-label-md text-light-on-surface">E-mail</span>
        <input name="email" type="email" required autoComplete="email" placeholder="nome@exemplo.com.br" className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 font-body text-body-md text-light-on-surface outline-none placeholder:text-light-placeholder focus:border-light-primary focus:ring-1 focus:ring-light-primary" />
      </label>

      {!isRegister ? (
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="password" className="font-label text-label-md text-light-on-surface">Senha</label>
          <button type="button" className="font-label text-label-md text-light-primary hover:underline">Esqueci minha senha</button>
        </div>
      ) : null}
      <PasswordField label={isRegister ? 'Senha' : undefined} hint={isRegister ? 'Use pelo menos 8 caracteres para proteger sua conta.' : undefined} />
      {isRegister ? (
        <PasswordField
          name="confirmPassword"
          label="Confirmar senha"
          autoComplete="new-password"
          placeholder="Digite sua senha novamente"
        />
      ) : null}

      {status ? <div role="status" className={`rounded px-3 py-2.5 font-body text-body-sm ${status.type === 'error' ? 'bg-light-error-container text-light-on-error-container' : 'bg-income-container text-on-income-container'}`}>{status.message}</div> : null}

      <button type="submit" disabled={isSubmitting} className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded bg-light-primary px-4 py-2.5 font-label text-label-lg text-light-on-primary transition-colors duration-150 hover:bg-light-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary disabled:cursor-wait disabled:opacity-70">
        {isSubmitting ? 'Validando…' : isRegister ? 'Criar conta' : 'Entrar'}
      </button>
    </form>
  );
}

export function validateAuthForm(view: AuthView, event: FormEvent<HTMLFormElement>) {
  const formData = new FormData(event.currentTarget);
  const values = {
    name: String(formData.get('name') ?? ''),
    email: String(formData.get('email') ?? ''),
    password: String(formData.get('password') ?? ''),
    confirmPassword: String(formData.get('confirmPassword') ?? ''),
  };

  // O Zod orienta a pessoa no navegador; a API continua sendo a autoridade da regra.
  if (view === 'register') return { view, parsed: registerSchema.safeParse(values) };
  return { view, parsed: loginSchema.safeParse(values) };
}
