import { useEffect, useMemo, useState } from 'react';
import type { AuthUser } from '../../auth/authApi';
import { transactionsApi, type Category, type MonthSummary, type Transaction } from '../../auth/transactionsApi';
import { Brand } from './Brand';
import { CardsPanel } from './CardsPanel';
import { cardsApi, type Card } from '../../auth/cardsApi';

type DashboardPageProps = { user: AuthUser; isLoggingOut: boolean; errorMessage: string | null; onLogout: () => void };
const money = (cents: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(cents / 100);
const currentMonth = () => new Date().toISOString().slice(0, 7);

export function DashboardPage({ user, isLoggingOut, errorMessage, onLogout }: DashboardPageProps) {
  const [month, setMonth] = useState(currentMonth);
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [filter, setFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState<MonthSummary | null>(null);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [categoryId, setCategoryId] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [availableCards, setAvailableCards] = useState<Card[]>([]);
  const [cardId, setCardId] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const monthLabel = useMemo(() => new Date(`${month}-01T12:00:00`).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }), [month]);

  async function refresh() {
    setBusy(true); setError(null);
    try {
      const [items, totals, options] = await Promise.all([transactionsApi.list(month), transactionsApi.summary(month), transactionsApi.listCategories(type)]);
      setTransactions(items); setSummary(totals); setCategories(options); setCategoryId(options[0]?.id ?? '');
      setAvailableCards(await cardsApi.list());
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Não foi possível carregar os dados.'); }
    finally { setBusy(false); }
  }
  useEffect(() => { void refresh(); }, [month]);
  useEffect(() => { void transactionsApi.listCategories(type).then((items) => { setCategories(items); setCategoryId(items[0]?.id ?? ''); }).catch((cause: unknown) => setError(cause instanceof Error ? cause.message : 'Erro ao carregar categorias.')); }, [type]);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(null);
    const cents = Math.round(Number(amount.replace(',', '.')) * 100);
    if (!Number.isSafeInteger(cents) || cents <= 0 || !categoryId || !description.trim()) { setError('Informe descrição, categoria e um valor válido.'); return; }
    setBusy(true);
    try {
      const input = { type, amountCents: cents, description: description.trim(), occurredAt: date, categoryId, ...(cardId ? { cardId } : {}) };
      if (editingId) await transactionsApi.update(editingId, input); else await transactionsApi.create(input);
      setEditingId(null); setDescription(''); setAmount(''); await refresh();
    }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Não foi possível salvar.'); }
    finally { setBusy(false); }
  }

  const visible = filter === 'all' ? transactions : transactions.filter((item) => item.type === filter);
  function shiftMonth(delta: number) { const [year, number] = month.split('-').map(Number) as [number, number]; const next = new Date(year, number - 1 + delta, 1); setMonth(`${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}`); }
  function edit(item: Transaction) { setEditingId(item.id); setType(item.type); setDescription(item.description); setAmount((item.amountCents / 100).toFixed(2).replace('.', ',')); setDate(item.occurredAt); setCategoryId(item.categoryId); }
  async function remove(item: Transaction) { if (!window.confirm(`Excluir o lançamento “${item.description}”?`)) return; setBusy(true); setError(null); try { await transactionsApi.remove(item.id); await refresh(); } catch (cause) { setError(cause instanceof Error ? cause.message : 'Não foi possível excluir.'); } finally { setBusy(false); } }

  return <main className="min-h-screen bg-light-surface px-4 py-6 text-light-on-surface sm:px-8 sm:py-8"><div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-light-outline-variant pb-5"><Brand /><div className="flex items-center gap-4"><span className="font-body text-body-sm text-light-on-surface-variant">{user.email}</span><button type="button" onClick={onLogout} disabled={isLoggingOut} className="rounded border border-light-outline-variant px-3 py-2 font-label text-label-md text-light-primary">{isLoggingOut ? 'Saindo…' : 'Sair'}</button></div></header>
    <section className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="font-headline text-headline-lg">Olá, {user.name}</h1><p className="text-light-on-surface-variant">Resumo de {monthLabel}</p></div><nav aria-label="Navegação mensal" className="flex items-center gap-2"><button type="button" onClick={() => shiftMonth(-1)} aria-label="Mês anterior" className="rounded border px-3 py-2">←</button><span className="min-w-36 text-center capitalize">{monthLabel}</span><button type="button" onClick={() => shiftMonth(1)} aria-label="Próximo mês" className="rounded border px-3 py-2">→</button></nav></section>
    {error || errorMessage ? <p role="alert" className="text-red-700">{error ?? errorMessage}</p> : null}
    <section aria-label="Resumo mensal" className="grid gap-3 sm:grid-cols-3">{[['Receitas', summary?.incomeCents], ['Despesas', summary?.expenseCents], ['Saldo', summary?.balanceCents]].map(([label, cents]) => <article key={String(label)} className="rounded-md border border-light-outline-variant bg-white p-5"><h2 className="text-sm text-light-on-surface-variant">{label}</h2><p className="mt-2 text-2xl font-semibold">{cents === undefined ? '…' : money(Number(cents))}</p></article>)}</section>
    <CardsPanel />
    <section className="grid gap-6 lg:grid-cols-2"><form onSubmit={save} className="flex flex-col gap-3 rounded-md border border-light-outline-variant bg-white p-5"><h2 className="font-semibold">{editingId ? 'Editar lançamento' : 'Novo lançamento'}</h2><label>Tipo<select value={type} onChange={(event) => setType(event.target.value as 'income' | 'expense')} className="mt-1 block w-full rounded border p-2"><option value="expense">Despesa</option><option value="income">Receita</option></select></label><label>Descrição<input required value={description} onChange={(event) => setDescription(event.target.value)} className="mt-1 block w-full rounded border p-2" /></label><label>Valor em reais<input required inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} className="mt-1 block w-full rounded border p-2" /></label><label>Data<input required type="date" value={date} onChange={(event) => setDate(event.target.value)} className="mt-1 block w-full rounded border p-2" /></label><label>Categoria<select required value={categoryId} onChange={(event) => setCategoryId(event.target.value)} className="mt-1 block w-full rounded border p-2">{categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>{type === 'expense' && availableCards.length ? <label>Cartão (opcional)<select value={cardId} onChange={(event) => setCardId(event.target.value)} className="mt-1 block w-full rounded border p-2"><option value="">Sem cartão</option>{availableCards.map((card) => <option key={card.id} value={card.id}>{card.name}</option>)}</select></label> : null}<button disabled={busy} className="rounded bg-light-primary px-4 py-2 text-white disabled:opacity-60">{busy ? 'Salvando…' : editingId ? 'Salvar alterações' : 'Adicionar lançamento'}</button>{editingId ? <button type="button" onClick={() => setEditingId(null)} className="rounded border px-4 py-2">Cancelar edição</button> : null}</form>
    <section className="rounded-md border border-light-outline-variant bg-white p-5"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-semibold">Lançamentos</h2><label className="text-sm">Filtrar<select value={filter} onChange={(event) => setFilter(event.target.value as 'all' | 'income' | 'expense')} className="ml-2 rounded border p-1"><option value="all">Todos</option><option value="income">Receitas</option><option value="expense">Despesas</option></select></label></div>{busy ? <p className="py-6">Carregando…</p> : visible.length === 0 ? <p className="py-6 text-light-on-surface-variant">Nenhum lançamento neste período.</p> : <ul className="mt-4 divide-y">{visible.map((item) => <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><span><span className="block">{item.description}</span><time className="text-sm text-light-on-surface-variant">{item.occurredAt}</time></span><span className={item.type === 'income' ? 'text-green-700' : 'text-light-on-surface'}>{item.type === 'income' ? '+' : '−'}{money(item.amountCents)}</span><span className="flex gap-2"><button type="button" onClick={() => edit(item)} className="rounded border px-2 py-1">Editar</button><button type="button" disabled={busy} onClick={() => void remove(item)} className="rounded border px-2 py-1">Excluir</button></span></li>)}</ul>}</section></section>
  </div></main>;
}
