import type { FastifyReply, FastifyRequest } from 'fastify';
import { and, eq, gt, isNull } from 'drizzle-orm';
import { db } from '../../db/client.js';
import { sessions, users } from '../../db/schema/index.js';
import { hashSessionToken, SESSION_COOKIE_NAME } from './crypto.js';

export type AuthenticatedUser = {
  id: string;
  name: string;
  email: string;
};

declare module 'fastify' {
  interface FastifyRequest {
    user: AuthenticatedUser;
  }
}

export async function authenticate(request: FastifyRequest, reply: FastifyReply): Promise<void> {
  const token = request.cookies[SESSION_COOKIE_NAME];
  if (!token) {
    reply.code(401).send({ message: 'Authentication required' });
    return;
  }

  const [sessionUser] = await db
    .select({ id: users.id, name: users.name, email: users.email })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(
      and(
        eq(sessions.tokenHash, hashSessionToken(token)),
        isNull(sessions.revokedAt),
        gt(sessions.expiresAt, new Date()),
      ),
    )
    .limit(1);

  if (!sessionUser) {
    reply.code(401).send({ message: 'Authentication required' });
    return;
  }

  // O handler recebe apenas a identidade validada; nunca o token original.
  request.user = sessionUser;
}
