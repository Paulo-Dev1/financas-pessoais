import { and, asc, eq, gte, sql } from 'drizzle-orm';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod/v4';
import { db } from '../../db/client.js';
import { cards, invoices, transactions } from '../../db/schema/index.js';
import { authenticate } from '../auth/middleware.js';

const params = z.object({ id: z.uuid() });
const query = z.object({ month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/).optional() });
const error = z.object({ message: z.string() });
const invoiceRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get('/cards/:id/invoices', { preHandler: authenticate, schema: { tags: ['Invoices'], params, querystring: query, response: { 200: z.array(z.object({ id: z.uuid(), cardId: z.uuid(), cardName: z.string(), periodStart: z.iso.date(), periodEnd: z.iso.date(), dueDate: z.iso.date(), status: z.enum(['open', 'paid']), totalCents: z.number().int() })), 401: error } } }, async (request) => {
    const conditions = [eq(invoices.userId, request.user.id), eq(invoices.cardId, request.params.id)];
    if (request.query.month) conditions.push(gte(invoices.periodEnd, `${request.query.month}-01`));
    return db.select({ id: invoices.id, cardId: invoices.cardId, cardName: cards.name, periodStart: invoices.periodStart, periodEnd: invoices.periodEnd, dueDate: invoices.dueDate, status: invoices.status, totalCents: sql<number>`coalesce(sum(${transactions.amountCents}), 0)::int` })
      .from(invoices).innerJoin(cards, eq(invoices.cardId, cards.id)).leftJoin(transactions, and(eq(transactions.invoiceId, invoices.id), eq(transactions.userId, request.user.id)))
      .where(and(...conditions)).groupBy(invoices.id, cards.name).orderBy(asc(invoices.periodEnd));
  });

  app.get('/invoices/:id/transactions', { preHandler: authenticate, schema: { tags: ['Invoices'], params, response: { 200: z.array(z.object({ id: z.uuid(), description: z.string(), amountCents: z.number().int(), occurredAt: z.iso.date() })), 401: error } } }, async (request) =>
    db.select({ id: transactions.id, description: transactions.description, amountCents: transactions.amountCents, occurredAt: transactions.occurredAt }).from(transactions).innerJoin(invoices, eq(transactions.invoiceId, invoices.id)).where(and(eq(invoices.id, request.params.id), eq(invoices.userId, request.user.id))).orderBy(asc(transactions.occurredAt)));

  app.post('/invoices/:id/pay', { preHandler: authenticate, schema: { tags: ['Invoices'], params, response: { 200: z.object({ id: z.uuid(), status: z.enum(['open', 'paid']) }), 401: error, 404: error } } }, async (request, reply) => {
    const [invoice] = await db.update(invoices).set({ status: 'paid', paidAt: new Date() }).where(and(eq(invoices.id, request.params.id), eq(invoices.userId, request.user.id))).returning({ id: invoices.id, status: invoices.status });
    if (!invoice) return reply.code(404).send({ message: 'Invoice not found' });
    return invoice;
  });
};
export default invoiceRoutes;
