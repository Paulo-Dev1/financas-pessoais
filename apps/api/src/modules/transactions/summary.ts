import { and, eq, gte, lt, sql } from 'drizzle-orm';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod/v4';
import { db } from '../../db/client.js';
import { transactions } from '../../db/schema/index.js';
import { authenticate } from '../auth/middleware.js';

const monthQuery = z.object({ month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/) });
const totalsResponse = z.object({ incomeCents: z.number().int(), expenseCents: z.number().int(), balanceCents: z.number().int() });

const summaryRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get('/transactions/summary', { preHandler: authenticate, schema: { tags: ['Transactions'], summary: 'Resume receitas, despesas e saldo do mês', querystring: monthQuery, response: { 200: totalsResponse, 401: z.object({ message: z.string() }) } } }, async (request) => {
    const [year, month] = request.query.month.split('-').map(Number) as [number, number];
    const start = `${request.query.month}-01`;
    const next = month === 12 ? `${year + 1}-01-01` : `${year}-${String(month + 1).padStart(2, '0')}-01`;
    const [totals] = await db.select({
      income: sql<string>`coalesce(sum(${transactions.amountCents}) filter (where ${transactions.type} = 'income'), 0)::text`,
      expense: sql<string>`coalesce(sum(${transactions.amountCents}) filter (where ${transactions.type} = 'expense'), 0)::text`,
    }).from(transactions).where(and(eq(transactions.userId, request.user.id), gte(transactions.occurredAt, start), lt(transactions.occurredAt, next)));
    const incomeCents = Number(totals?.income ?? 0);
    const expenseCents = Number(totals?.expense ?? 0);
    return { incomeCents, expenseCents, balanceCents: incomeCents - expenseCents };
  });
};

export default summaryRoutes;
