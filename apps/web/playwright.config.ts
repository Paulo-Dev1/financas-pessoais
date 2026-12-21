import { defineConfig } from '@playwright/test';

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error('DATABASE_URL precisa apontar para o PostgreSQL descartável de E2E.');

export default defineConfig({
  testDir: './e2e',
  use: { baseURL: 'http://127.0.0.1:5174', headless: true },
  webServer: [
    { command: 'pnpm dev:api', cwd: '../../', url: 'http://127.0.0.1:3334/health', reuseExistingServer: false, env: { DATABASE_URL: databaseUrl, PORT: '3334', HOST: '127.0.0.1', WEB_ORIGIN: 'http://127.0.0.1:5174', NODE_ENV: 'test' } },
    { command: 'pnpm --filter @financas-pessoais/web dev --host 127.0.0.1 --port 5174', cwd: '../../', url: 'http://127.0.0.1:5174', reuseExistingServer: false, env: { VITE_API_URL: 'http://127.0.0.1:3334' } },
  ],
});
