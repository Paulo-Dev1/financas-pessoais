import type { AuthUser } from '../../auth/authApi';
import { Brand } from './Brand';

type DashboardPageProps = {
  user: AuthUser;
  isLoggingOut: boolean;
  errorMessage: string | null;
  onLogout: () => void;
};

export function DashboardPage({ user, isLoggingOut, errorMessage, onLogout }: DashboardPageProps) {
  return (
    <main className="min-h-screen bg-light-surface px-4 py-6 text-light-on-surface sm:px-8 sm:py-8">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-light-outline-variant pb-5">
          <Brand />
          <div className="flex items-center gap-4">
            <span className="font-body text-body-sm text-light-on-surface-variant">{user.email}</span>
            <button
              type="button"
              onClick={onLogout}
              disabled={isLoggingOut}
              className="rounded border border-light-outline-variant px-3 py-2 font-label text-label-md text-light-primary hover:bg-light-surface-container-low disabled:opacity-60"
            >
              {isLoggingOut ? 'Saindo…' : 'Sair'}
            </button>
          </div>
        </header>

        <section aria-labelledby="dashboardTitle" className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-6 sm:p-8">
          <h1 id="dashboardTitle" className="font-headline text-headline-lg">Olá, {user.email}</h1>
          <p className="mt-2 font-body text-body-md text-light-on-surface-variant">
            Sua área pessoal está protegida pela sessão da sua conta.
          </p>
          {errorMessage ? <p role="alert" className="mt-4 font-body text-body-sm text-light-on-error-container">{errorMessage}</p> : null}
        </section>
      </div>
    </main>
  );
}
