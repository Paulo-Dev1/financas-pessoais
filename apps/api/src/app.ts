import cors from '@fastify/cors';
import cookie from '@fastify/cookie';
import swagger from '@fastify/swagger';
import Fastify, { type FastifyServerOptions } from 'fastify';
import ScalarApiReference from '@scalar/fastify-api-reference';
import { jsonSchemaTransform, serializerCompiler, validatorCompiler } from 'fastify-type-provider-zod';
import healthRoutes from './routes/health.js';
import authRoutes from './modules/auth/routes.js';

// Opções permitem desligar logs nos testes mantendo o padrão normal do servidor.
export function buildApp(options: FastifyServerOptions = { logger: true }) {
  const app = Fastify(options);

  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  void app.register(cors, {
    origin: process.env.WEB_ORIGIN ?? 'http://localhost:5173',
    credentials: true,
  });

  void app.register(cookie);

  void app.register(swagger, {
    openapi: {
      info: {
        title: 'Finanças pessoais API',
        description: 'API para registrar e acompanhar receitas e despesas.',
        version: '0.0.0',
      },
    },
    transform: jsonSchemaTransform,
  });

  void app.register(ScalarApiReference, {
    routePrefix: '/reference',
    configuration: {
      title: 'Finanças pessoais API',
    },
  });

  void app.register(healthRoutes);
  void app.register(authRoutes);

  return app;
}
