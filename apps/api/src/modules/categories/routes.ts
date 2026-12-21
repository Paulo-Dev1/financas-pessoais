import { asc, eq } from 'drizzle-orm';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod/v4';
import { db } from '../../db/client.js';
import { categories } from '../../db/schema/index.js';
import { authenticate } from '../auth/middleware.js';

const categorySchema = z.object({ id: z.uuid(), name: z.string(), type: z.enum(['income', 'expense']), sortOrder: z.number().int() });
const querySchema = z.object({ type: z.enum(['income', 'expense']).optional() });

const categoryRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get('/categories', {
    preHandler: authenticate,
    schema: {
      tags: ['Categories'],
      summary: 'Lista categorias fixas por tipo de lançamento',
      querystring: querySchema,
      response: { 200: z.array(categorySchema), 401: z.object({ message: z.string() }) },
    },
  }, async (request) => {
    const conditions = request.query.type ? eq(categories.type, request.query.type) : undefined;
    return db.select({ id: categories.id, name: categories.name, type: categories.type, sortOrder: categories.sortOrder })
      .from(categories).where(conditions).orderBy(asc(categories.type), asc(categories.sortOrder), asc(categories.name));
  });
};

export default categoryRoutes;
