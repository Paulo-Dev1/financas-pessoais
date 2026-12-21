import { and, eq } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { cards, invoices } from '../../db/schema/index.js';
import { invoiceDueDate, invoicePeriodForPurchase } from './invoicePeriod.js';

// Resolve o cartão do usuário e cria o ciclo correspondente sem calcular encargos.
export async function resolveInvoice(userId: string, cardId: string, purchaseDate: string): Promise<string | null> {
  const [card] = await db.select().from(cards).where(and(eq(cards.id, cardId), eq(cards.userId, userId))).limit(1);
  if (!card) return null;
  const period = invoicePeriodForPurchase(purchaseDate, card.closingDay);
  const [existing] = await db.select({ id: invoices.id }).from(invoices).where(and(eq(invoices.cardId, card.id), eq(invoices.userId, userId), eq(invoices.periodStart, period.periodStart), eq(invoices.periodEnd, period.periodEnd))).limit(1);
  if (existing) return existing.id;
  const [created] = await db.insert(invoices).values({ userId, cardId, ...period, dueDate: invoiceDueDate(period.periodEnd, card.dueDay) }).returning({ id: invoices.id });
  return created?.id ?? null;
}
