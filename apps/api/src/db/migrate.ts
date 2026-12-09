import 'dotenv/config';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { db, queryClient } from './client.js';

try {
  // As migrations são aplicadas em ordem e registradas pelo Drizzle para evitar repetição.
  await migrate(db, { migrationsFolder: './drizzle' });
  console.log('Migrations aplicadas com sucesso.');
} finally {
  await queryClient.end();
}
