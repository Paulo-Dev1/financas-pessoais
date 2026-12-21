import { and, asc, eq } from 'drizzle-orm';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod/v4';
import { db } from '../../db/client.js';
import { cards } from '../../db/schema/index.js';
import { authenticate } from '../auth/middleware.js';

const body = z.object({ name: z.string().trim().min(1).max(80), closingDay: z.number().int().min(1).max(31), dueDay: z.number().int().min(1).max(31) });
const params = z.object({ id: z.uuid() });
const response = z.object({ id: z.uuid(), name: z.string(), closingDay: z.number().int(), dueDay: z.number().int() });
const error = z.object({ message: z.string() });

const cardRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get('/cards', { preHandler: authenticate, schema: { tags: ['Cards'], response: { 200: z.array(response), 401: error } } }, async (request) =>
    db.select({ id: cards.id, name: cards.name, closingDay: cards.closingDay, dueDay: cards.dueDay }).from(cards).where(eq(cards.userId, request.user.id)).orderBy(asc(cards.name)));

  app.post('/cards', { preHandler: authenticate, schema: { tags: ['Cards'], body, response: { 201: response, 401: error, 500: error } } }, async (request, reply) => {
    const [created] = await db.insert(cards).values({ ...request.body, userId: request.user.id }).returning({ id: cards.id, name: cards.name, closingDay: cards.closingDay, dueDay: cards.dueDay });
    if (!created) return reply.code(500).send({ message: 'Unable to create card' });
    return reply.code(201).send(created);
  });

  app.patch('/cards/:id', { preHandler: authenticate, schema: { tags: ['Cards'], params, body, response: { 200: response, 401: error, 404: error } } }, async (request, reply) => {
    const [updated] = await db.update(cards).set({ ...request.body, updatedAt: new Date() }).where(and(eq(cards.id, request.params.id), eq(cards.userId, request.user.id))).returning({ id: cards.id, name: cards.name, closingDay: cards.closingDay, dueDay: cards.dueDay });
    if (!updated) return reply.code(404).send({ message: 'Card not found' });
    return updated;
  });

  app.delete('/cards/:id', { preHandler: authenticate, schema: { tags: ['Cards'], params, response: { 204: z.null(), 401: error, 404: error } } }, async (request, reply) => {
    const [deleted] = await db.delete(cards).where(and(eq(cards.id, request.params.id), eq(cards.userId, request.user.id))).returning({ id: cards.id });
    if (!deleted) return reply.code(404).send({ message: 'Card not found' });
    return reply.code(204).send(null);
  });
};

export default cardRoutes;
