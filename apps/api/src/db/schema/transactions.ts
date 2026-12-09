import { integer, pgEnum, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { uuidv7 } from 'uuidv7';
import { categories } from './categories.js';

export const transactionType = pgEnum('transaction_type', ['income', 'expense']);

export const transactions = pgTable('transactions', {
  id: uuid('id').primaryKey().$defaultFn(uuidv7),
  type: transactionType('type').notNull(),
  // O valor fica em centavos para evitar erros de ponto flutuante em dinheiro.
  amountCents: integer('amount_cents').notNull(),
  description: text('description').notNull(),
  occurredAt: timestamp('occurred_at', { withTimezone: true }).notNull(),
  categoryId: uuid('category_id').notNull().references(() => categories.id),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});
