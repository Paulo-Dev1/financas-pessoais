import { date, index, integer, pgEnum, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { uuidv7 } from 'uuidv7';
import { categories } from './categories.js';
import { users } from './users.js';
import { cards, invoices } from './cards.js';

export const transactionType = pgEnum('transaction_type', ['income', 'expense']);

export const transactions = pgTable(
  'transactions',
  {
    id: uuid('id').primaryKey().$defaultFn(uuidv7),
    userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    cardId: uuid('card_id').references(() => cards.id, { onDelete: 'set null' }),
    invoiceId: uuid('invoice_id').references(() => invoices.id, { onDelete: 'set null' }),
    type: transactionType('type').notNull(),
    // O valor fica em centavos para evitar erros de ponto flutuante em dinheiro.
    amountCents: integer('amount_cents').notNull(),
    description: text('description').notNull(),
    // A data representa um dia do calendário e não deve sofrer conversão de fuso.
    occurredAt: date('occurred_at', { mode: 'string' }).notNull(),
    categoryId: uuid('category_id').notNull().references(() => categories.id),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => ({ userIdIndex: index('transactions_user_id_idx').on(table.userId) }),
);
