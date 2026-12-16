import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import type { FastifyReply } from 'fastify';
import { and, eq, gt, isNull } from 'drizzle-orm';
import { z } from 'zod/v4';
import { db } from '../../db/client.js';
import { sessions, users } from '../../db/schema/index.js';
import {
  createSessionToken,
  hashPassword,
  hashSessionToken,
  SESSION_COOKIE_NAME,
  SESSION_DURATION_SECONDS,
  verifyPassword,
} from './crypto.js';
import { authenticate } from './middleware.js';

const loginCredentialsSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(8),
});

const registerCredentialsSchema = loginCredentialsSchema.extend({
  name: z.string().trim().min(2).max(100),
});

const userResponseSchema = z.object({
  user: z.object({
    id: z.uuid(),
    name: z.string(),
    email: z.email(),
  }),
});

const messageResponseSchema = z.object({ message: z.string() });

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function setSessionCookie(reply: FastifyReply, token: string): void {
  // O cookie não pode ser lido pelo JavaScript do navegador.
  reply.setCookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_DURATION_SECONDS,
  });
}

const authRoutes: FastifyPluginAsyncZod = async (app) => {
  app.post(
    '/auth/register',
    {
      schema: {
        tags: ['Auth'],
        summary: 'Cria uma conta e inicia uma sessão',
        body: registerCredentialsSchema,
        response: {
          201: userResponseSchema,
          409: messageResponseSchema,
          500: messageResponseSchema,
        },
      },
    },
    async (request, reply) => {
      const email = normalizeEmail(request.body.email);
      const passwordHash = await hashPassword(request.body.password);
      const name = request.body.name.trim();

      try {
        const [user] = await db.insert(users).values({ name, email, passwordHash }).returning({ id: users.id, name: users.name, email: users.email });
        if (!user) return reply.code(500).send({ message: 'Unable to create account' });

        const token = createSessionToken();
        await db.insert(sessions).values({
          userId: user.id,
          tokenHash: hashSessionToken(token),
          expiresAt: new Date(Date.now() + SESSION_DURATION_SECONDS * 1000),
        });
        setSessionCookie(reply, token);
        return reply.code(201).send({ user });
      } catch (error: unknown) {
        if (typeof error === 'object' && error !== null && 'code' in error && error.code === '23505') {
          return reply.code(409).send({ message: 'Email already registered' });
        }
        throw error;
      }
    },
  );

  app.post(
    '/auth/login',
    {
      schema: {
        tags: ['Auth'],
        summary: 'Autentica uma conta e inicia uma sessão',
        body: loginCredentialsSchema,
        response: {
          200: userResponseSchema,
          401: messageResponseSchema,
        },
      },
    },
    async (request, reply) => {
      const email = normalizeEmail(request.body.email);
      const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
      const passwordMatches = user ? await verifyPassword(request.body.password, user.passwordHash) : false;

      if (!user || !passwordMatches) {
        return reply.code(401).send({ message: 'Invalid email or password' });
      }

      const token = createSessionToken();
      await db.insert(sessions).values({
        userId: user.id,
        tokenHash: hashSessionToken(token),
        expiresAt: new Date(Date.now() + SESSION_DURATION_SECONDS * 1000),
      });
      setSessionCookie(reply, token);
      return { user: { id: user.id, name: user.name, email: user.email } };
    },
  );

  app.post(
    '/auth/logout',
    {
      schema: {
        tags: ['Auth'],
        summary: 'Encerra a sessão atual',
        response: { 200: messageResponseSchema },
      },
    },
    async (request, reply) => {
      const token = request.cookies[SESSION_COOKIE_NAME];
      if (token) {
        await db.update(sessions)
          .set({ revokedAt: new Date() })
          .where(and(eq(sessions.tokenHash, hashSessionToken(token)), isNull(sessions.revokedAt), gt(sessions.expiresAt, new Date())));
      }

      reply.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
      return { message: 'Logged out' };
    },
  );

  app.get(
    '/auth/me',
    {
      preHandler: authenticate,
      schema: {
        tags: ['Auth'],
        summary: 'Retorna o usuário da sessão atual',
        response: {
          200: userResponseSchema,
          401: messageResponseSchema,
        },
      },
    },
    async (request) => ({ user: request.user }),
  );
};

export default authRoutes;
