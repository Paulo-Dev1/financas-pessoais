import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

function App() {
  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12 text-slate-100">
      <section className="mx-auto flex min-h-[70vh] max-w-3xl flex-col justify-center">
        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-cyan-400">
          Finanças pessoais
        </p>
        <h1 className="max-w-2xl text-4xl font-bold tracking-tight sm:text-6xl">
          Seu dinheiro, mais simples de entender.
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">
          A interface inicial está funcionando. Em seguida, vamos conectar o cadastro de receitas,
          despesas e categorias à API.
        </p>
        <div className="mt-10 rounded-2xl border border-slate-800 bg-slate-900/80 p-6 shadow-2xl shadow-cyan-950/20">
          <p className="text-sm text-slate-400">Status da interface</p>
          <p className="mt-2 text-xl font-semibold text-emerald-400">Pronta para começar</p>
        </div>
      </section>
    </main>
  );
}

// A montagem fica em um único ponto para facilitar a evolução da aplicação React.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
