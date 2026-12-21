import { z } from 'zod';

const categorySchema = z.object({ id: z.uuid(), name: z.string(), type: z.enum(['income', 'expense']), sortOrder: z.number().int() });
const transactionSchema = z.object({ id: z.uuid(), type: z.enum(['income', 'expense']), amountCents: z.number().int(), description: z.string(), occurredAt: z.iso.date(), categoryId: z.uuid() });
const summarySchema = z.object({ incomeCents: z.number().int(), expenseCents: z.number().int(), balanceCents: z.number().int() });
export type Category = z.infer<typeof categorySchema>;
export type Transaction = z.infer<typeof transactionSchema>;
export type MonthSummary = z.infer<typeof summarySchema>;
export type TransactionInput = Omit<Transaction, 'id'> & { cardId?: string };
const apiUrl = (import.meta as ImportMeta & { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ?? 'http://localhost:3333';

// Valida todas as respostas externas antes de expor dados à interface.
export const transactionsApi = {
  async listCategories(type: 'income' | 'expense'): Promise<Category[]> {
    const response = await fetch(`${apiUrl}/categories?type=${type}`, { credentials: 'include' });
    if (!response.ok) throw new Error('Não foi possível carregar categorias.');
    return z.array(categorySchema).parse(await response.json());
  },
  async list(month: string, type?: 'income' | 'expense'): Promise<Transaction[]> {
    const query = new URLSearchParams({ month });
    if (type) query.set('type', type);
    const response = await fetch(`${apiUrl}/transactions?${query}`, { credentials: 'include' });
    if (!response.ok) throw new Error('Não foi possível carregar lançamentos.');
    return z.array(transactionSchema).parse(await response.json());
  },
  async summary(month: string): Promise<MonthSummary> {
    const response = await fetch(`${apiUrl}/transactions/summary?month=${month}`, { credentials: 'include' });
    if (!response.ok) throw new Error('Não foi possível carregar o resumo.');
    return summarySchema.parse(await response.json());
  },
  async create(input: TransactionInput): Promise<Transaction> {
    const response = await fetch(`${apiUrl}/transactions`, { method: 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify(input) });
    if (!response.ok) throw new Error('Não foi possível salvar o lançamento.');
    return transactionSchema.parse(await response.json());
  },
  async update(id: string, input: TransactionInput): Promise<Transaction> {
    const response = await fetch(`${apiUrl}/transactions/${id}`, { method: 'PATCH', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify(input) });
    if (!response.ok) throw new Error('Não foi possível atualizar o lançamento.');
    return transactionSchema.parse(await response.json());
  },
  async remove(id: string): Promise<void> {
    const response = await fetch(`${apiUrl}/transactions/${id}`, { method: 'DELETE', credentials: 'include' });
    if (!response.ok) throw new Error('Não foi possível excluir o lançamento.');
  },
};
