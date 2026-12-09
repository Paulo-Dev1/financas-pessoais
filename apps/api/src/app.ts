import cors from '@fastify/cors';
import swagger from '@fastify/swagger';
import Fastify from 'fastify';
import ScalarApiReference from '@scalar/fastify-api-reference';
import { jsonSchemaTransform, serializerCompiler, validatorCompiler } from 'fastify-type-provider-zod';
import healthRoutes from './routes/health.js';

export function buildApp() {
  const app = Fastify({ logger: true });

  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  void app.register(cors, {
    origin: process.env.WEB_ORIGIN ?? 'http://localhost:5173',
  });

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

  return app;
}
