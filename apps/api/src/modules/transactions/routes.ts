import { and, asc, eq, gte, lt } from 'drizzle-orm';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod/v4';
import { db } from '../../db/client.js';
import { categories, transactions } from '../../db/schema/index.js';
import { authenticate } from '../auth/middleware.js';
import { resolveInvoice } from '../cards/invoices.js';

const dateSchema = z.iso.date();
const typeSchema = z.enum(['income', 'expense']);
const transactionBody = z.object({ type: typeSchema, amountCents: z.number().int().positive(), description: z.string().trim().min(1).max(200), occurredAt: dateSchema, categoryId: z.uuid(), cardId: z.uuid().optional() });
const monthQuery = z.object({ month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/), type: typeSchema.optional() });
const idParams = z.object({ id: z.uuid() });
const transactionResponse = z.object({ id: z.uuid(), type: typeSchema, amountCents: z.number().int(), description: z.string(), occurredAt: dateSchema, categoryId: z.uuid(), cardId: z.uuid().nullable(), invoiceId: z.uuid().nullable() });
const errorResponse = z.object({ message: z.string() });

function monthBounds(month: string): { start: string; end: string } {
  const [year, monthNumber] = month.split('-').map(Number) as [number, number];
  const endYear = monthNumber === 12 ? year + 1 : year;
  const endMonth = monthNumber === 12 ? 1 : monthNumber + 1;
  return { start: `${month}-01`, end: `${endYear}-${String(endMonth).padStart(2, '0')}-01` };
}

// Todas as operações carregam o identificador da sessão para impedir acesso cruzado entre contas.
const transactionRoutes: FastifyPluginAsyncZod = async (app) => {
  app.post('/transactions', { preHandler: authenticate, schema: { tags: ['Transactions'], body: transactionBody, response: { 201: transactionResponse, 400: errorResponse, 401: errorResponse } } }, async (request, reply) => {
    const [category] = await db.select({ id: categories.id }).from(categories).where(and(eq(categories.id, request.body.categoryId), eq(categories.type, request.body.type))).limit(1);
    if (!category) return reply.code(400).send({ message: 'Category does not match transaction type' });
    const invoiceId = request.body.cardId ? await resolveInvoice(request.user.id, request.body.cardId, request.body.occurredAt) : undefined;
    if (request.body.cardId && !invoiceId) return reply.code(400).send({ message: 'Card not found for this user' });
    const [created] = await db.insert(transactions).values({ ...request.body, invoiceId, userId: request.user.id }).returning();
    if (!created) return reply.code(400).send({ message: 'Unable to create transaction' });
    return reply.code(201).send(created);
  });

  app.get('/transactions', { preHandler: authenticate, schema: { tags: ['Transactions'], querystring: monthQuery, response: { 200: z.array(transactionResponse), 401: errorResponse } } }, async (request) => {
    const { start, end } = monthBounds(request.query.month);
    const clauses = [eq(transactions.userId, request.user.id), gte(transactions.occurredAt, start), lt(transactions.occurredAt, end)];
    if (request.query.type) clauses.push(eq(transactions.type, request.query.type));
    return db.select().from(transactions).where(and(...clauses)).orderBy(asc(transactions.occurredAt), asc(transactions.createdAt));
  });

  app.patch('/transactions/:id', { preHandler: authenticate, schema: { tags: ['Transactions'], params: idParams, body: transactionBody, response: { 200: transactionResponse, 400: errorResponse, 401: errorResponse, 404: errorResponse } } }, async (request, reply) => {
    const [category] = await db.select({ id: categories.id }).from(categories).where(and(eq(categories.id, request.body.categoryId), eq(categories.type, request.body.type))).limit(1);
    if (!category) return reply.code(400).send({ message: 'Category does not match transaction type' });
    const invoiceId = request.body.cardId ? await resolveInvoice(request.user.id, request.body.cardId, request.body.occurredAt) : null;
    if (request.body.cardId && !invoiceId) return reply.code(400).send({ message: 'Card not found for this user' });
    const [updated] = await db.update(transactions).set({ ...request.body, invoiceId }).where(and(eq(transactions.id, request.params.id), eq(transactions.userId, request.user.id))).returning();
    if (!updated) return reply.code(404).send({ message: 'Transaction not found' });
    return updated;
  });

  app.delete('/transactions/:id', { preHandler: authenticate, schema: { tags: ['Transactions'], params: idParams, response: { 204: z.null(), 401: errorResponse, 404: errorResponse } } }, async (request, reply) => {
    const [deleted] = await db.delete(transactions).where(and(eq(transactions.id, request.params.id), eq(transactions.userId, request.user.id))).returning({ id: transactions.id });
    if (!deleted) return reply.code(404).send({ message: 'Transaction not found' });
    return reply.code(204).send(null);
  });
};

export default transactionRoutes;
