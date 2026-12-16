import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AuthPage } from './components/auth/AuthPage';
import { DashboardPage } from './components/auth/DashboardPage';
import { authApi, type AuthUser } from './auth/authApi';
import type { AuthView } from './components/auth/types';
import './styles.css';

function App() {
  const [view, setView] = useState<AuthView>('login');
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const [path, setPath] = useState(window.location.pathname);

  function navigate(nextPath: string, replace = false) {
    if (replace) window.history.replaceState({}, '', nextPath);
    else window.history.pushState({}, '', nextPath);
    setPath(nextPath);
  }

  useEffect(() => {
    function handlePopState() {
      setPath(window.location.pathname);
    }
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    let isMounted = true;

    // A API valida o cookie no servidor; o frontend nunca lê ou guarda o token.
    void authApi.currentUser()
      .then((authenticatedUser) => {
        if (isMounted) setUser(authenticatedUser);
      })
      .catch(() => {
        if (isMounted) setUser(null);
      })
      .finally(() => {
        if (isMounted) setIsCheckingSession(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (isCheckingSession) return;
    if (user && path !== '/app') navigate('/app', true);
    if (!user && path !== '/login') navigate('/login', true);
  }, [isCheckingSession, path, user]);

  async function handleLogout() {
    setIsLoggingOut(true);
    setLogoutError(null);
    try {
      await authApi.logout();
      setUser(null);
      setView('login');
      navigate('/login', true);
    } catch {
      setLogoutError('Não foi possível encerrar a sessão. Tente novamente.');
    } finally {
      setIsLoggingOut(false);
    }
  }

  if (isCheckingSession) {
    return <main className="flex min-h-screen items-center justify-center bg-light-surface font-body text-body-md text-light-on-surface-variant">Verificando sessão…</main>;
  }

  if (user && path === '/app') {
    return <DashboardPage user={user} isLoggingOut={isLoggingOut} errorMessage={logoutError} onLogout={handleLogout} />;
  }

  return <AuthPage view={view} onChangeView={setView} onAuthenticated={(authenticatedUser) => {
    setUser(authenticatedUser);
    navigate('/app');
  }} />;
}

// Monta a aplicação no elemento definido pelo index.html.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
