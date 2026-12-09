import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';

// O cliente é criado uma vez por processo para reaproveitar conexões com o PostgreSQL.
const connectionString = process.env.DATABASE_URL ?? 'postgresql://financas:financas_local@localhost:5432/financas_pessoais';
const queryClient = postgres(connectionString);

export const db = drizzle(queryClient);

export { queryClient };
