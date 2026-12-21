import { z } from 'zod';
const cardSchema = z.object({ id: z.uuid(), name: z.string(), closingDay: z.number().int(), dueDay: z.number().int() });
export type Card = z.infer<typeof cardSchema>;
const invoiceSchema = z.object({ id: z.uuid(), cardId: z.uuid(), cardName: z.string(), periodStart: z.iso.date(), periodEnd: z.iso.date(), dueDate: z.iso.date(), status: z.enum(['open', 'paid']), totalCents: z.number().int() });
export type Invoice = z.infer<typeof invoiceSchema>;
const invoiceTransactionSchema = z.object({ id: z.uuid(), description: z.string(), amountCents: z.number().int(), occurredAt: z.iso.date() });
const base = (import.meta as ImportMeta & { env?: { VITE_API_URL?: string } }).env?.VITE_API_URL ?? 'http://localhost:3333';
// O navegador recebe e valida contratos JSON da API; ele não acessa dados de cartões diretamente.
export const cardsApi = {
  async list() { const response = await fetch(`${base}/cards`, { credentials: 'include' }); if (!response.ok) throw new Error('Não foi possível carregar cartões.'); return z.array(cardSchema).parse(await response.json()); },
  async save(input: { id?: string; name: string; closingDay: number; dueDay: number }) { const response = await fetch(`${base}/cards${input.id ? `/${input.id}` : ''}`, { method: input.id ? 'PATCH' : 'POST', credentials: 'include', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: input.name, closingDay: input.closingDay, dueDay: input.dueDay }) }); if (!response.ok) throw new Error('Não foi possível salvar o cartão.'); return cardSchema.parse(await response.json()); },
  async remove(id: string) { const response = await fetch(`${base}/cards/${id}`, { method: 'DELETE', credentials: 'include' }); if (!response.ok) throw new Error('Não foi possível excluir o cartão.'); },
  async invoices(cardId: string, month: string) { const response = await fetch(`${base}/cards/${cardId}/invoices?month=${month}`, { credentials: 'include' }); if (!response.ok) throw new Error('Não foi possível carregar faturas.'); return z.array(invoiceSchema).parse(await response.json()); },
  async invoiceTransactions(id: string) { const response = await fetch(`${base}/invoices/${id}/transactions`, { credentials: 'include' }); if (!response.ok) throw new Error('Não foi possível carregar compras da fatura.'); return z.array(invoiceTransactionSchema).parse(await response.json()); },
  async pay(id: string) { const response = await fetch(`${base}/invoices/${id}/pay`, { method: 'POST', credentials: 'include' }); if (!response.ok) throw new Error('Não foi possível atualizar a fatura.'); },
};
