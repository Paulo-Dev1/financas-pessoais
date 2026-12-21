import { integer, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { uuidv7 } from 'uuidv7';

export const categoryType = pgEnum('category_type', ['income', 'expense']);

export const categories = pgTable('categories', {
  id: uuid('id').primaryKey().$defaultFn(uuidv7),
  name: text('name').notNull(),
  type: categoryType('type').notNull(),
  // Mantemos uma ordem simples para a futura tela de seleção de categorias.
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => ({ nameTypeUnique: uniqueIndex('categories_name_type_unique').on(table.name, table.type) }));
