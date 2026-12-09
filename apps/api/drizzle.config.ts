import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';

// Centraliza a configuração das migrations para que o schema e o banco local usem a mesma conexão.
export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema/index.ts',
  out: './drizzle',
  dbCredentials: {
    url: process.env.DATABASE_URL ?? 'postgresql://financas:financas_local@localhost:5432/financas_pessoais',
  },
});
