import { expect } from 'chai';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PostgreSqlContainer } from '@testcontainers/postgresql';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import { after, before, describe, it } from 'mocha';

describe('migration de propriedade e data de lançamentos', function () {
  this.timeout(120_000);
  let container: Awaited<ReturnType<PostgreSqlContainer['start']>>;
  let query: ReturnType<typeof postgres>;
  let temporaryMigrations: string;
  before(async () => {
    container = await new PostgreSqlContainer('postgres:17-alpine').start();
    query = postgres(container.getConnectionUri());
    const metadataPath = './drizzle/meta';
    const journal = JSON.parse(await readFile(join(metadataPath, '_journal.json'), 'utf8')) as { entries: Array<{ idx: number; tag: string }> };
    temporaryMigrations = await mkdtemp(join(tmpdir(), 'financas-migrations-'));
    await mkdir(join(temporaryMigrations, 'meta'));
    for (const entry of journal.entries.filter((item) => item.idx <= 3)) {
      await writeFile(join(temporaryMigrations, `${entry.tag}.sql`), await readFile(`./drizzle/${entry.tag}.sql`));
      await writeFile(join(temporaryMigrations, 'meta', `${String(entry.idx).padStart(4, '0')}_snapshot.json`), await readFile(join(metadataPath, `${String(entry.idx).padStart(4, '0')}_snapshot.json`)));
    }
    const oldJournal = { ...journal, entries: journal.entries.filter((item) => item.idx <= 3) };
    await writeFile(join(temporaryMigrations, 'meta', '_journal.json'), JSON.stringify(oldJournal));
    const db = drizzle(query);
    await migrate(db, { migrationsFolder: temporaryMigrations });
    const [user] = await query`INSERT INTO users (id, name, email, password_hash) VALUES (gen_random_uuid(), 'Legacy', 'legacy@example.com', 'hash') RETURNING id`;
    const [category] = await query`INSERT INTO categories (id, name, type, sort_order) VALUES (gen_random_uuid(), 'Mercado', 'expense', 1) RETURNING id`;
    await query`INSERT INTO transactions (id, type, amount_cents, description, occurred_at, category_id) VALUES (gen_random_uuid(), 'expense', 1234, 'Antigo', '2026-11-03T18:45:00Z', ${category.id})`;
    await migrate(db, { migrationsFolder: './drizzle' });
  });
  after(async () => {
    await query?.end();
    await container?.stop();
    if (temporaryMigrations) await rm(temporaryMigrations, { recursive: true, force: true });
  });
  it('atribui o lançamento existente e preserva o dia de calendário', async () => {
    const [row] = await query`SELECT t.user_id, t.occurred_at::text AS occurred_at FROM transactions t JOIN users u ON u.id = t.user_id WHERE u.email = 'legacy@example.com'`;
    expect(row.user_id).to.be.a('string');
    expect(row.occurred_at).to.equal('2026-11-03');
  });
});
