import { sql } from 'drizzle-orm';
import { db, queryClient } from './client.js';

const initialCategories = [
  ['Mercado', 'expense', 1],
  ['Alimentação', 'expense', 2],
  ['Transporte', 'expense', 3],
  ['Moradia', 'expense', 4],
  ['Saúde', 'expense', 5],
  ['Lazer', 'expense', 6],
  ['Salário', 'income', 1],
] as const;

// Insere o catálogo fixo em uma transação; a chave única torna execuções repetidas seguras.
try {
  await db.transaction(async (tx) => {
    for (const [name, type, sortOrder] of initialCategories) {
      await tx.execute(sql`INSERT INTO categories (id, name, type, sort_order)
        VALUES (gen_random_uuid(), ${name}, ${type}::category_type, ${sortOrder})
        ON CONFLICT (name, type) DO NOTHING`);
    }
  });
  console.log('Categorias iniciais carregadas.');
} finally {
  await queryClient.end();
}
