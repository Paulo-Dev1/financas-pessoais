import { expect } from 'chai';
import { execFileSync } from 'node:child_process';
import { PostgreSqlContainer } from '@testcontainers/postgresql';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import { after, before, describe, it } from 'mocha';
import { hashSessionToken, SESSION_COOKIE_NAME } from '../src/modules/auth/crypto.js';

describe('API de categorias e lançamentos (PostgreSQL isolado)', function () {
  this.timeout(120_000);
  let container: Awaited<ReturnType<PostgreSqlContainer['start']>>;
  let query: ReturnType<typeof postgres>;
  let app: Awaited<ReturnType<(typeof import('../src/app.js'))['buildApp']>>;
  let cookie: string;
  let categoryId: string;
  let otherCookie: string;

  before(async () => {
    container = await new PostgreSqlContainer('postgres:17-alpine').start();
    process.env.DATABASE_URL = container.getConnectionUri();
    query = postgres(process.env.DATABASE_URL);
    const testDb = drizzle(query);
    await migrate(testDb, { migrationsFolder: './drizzle' });
    const { buildApp } = await import('../src/app.js');
    app = buildApp({ logger: false });
    const [user] = await query`INSERT INTO users (id, name, email, password_hash) VALUES
      (gen_random_uuid(), 'Teste', 'teste@example.com', 'irrelevante'),
      (gen_random_uuid(), 'Outro', 'outro@example.com', 'irrelevante') RETURNING id`;
    const [secondUser] = await query`SELECT id FROM users WHERE email = 'outro@example.com'`;
    const token = 'token-integration-test';
    const secondToken = 'token-other-user';
    await query`INSERT INTO sessions (id, user_id, token_hash, expires_at) VALUES
      (gen_random_uuid(), ${user.id}, ${hashSessionToken(token)}, now() + interval '1 day'),
      (gen_random_uuid(), ${secondUser.id}, ${hashSessionToken(secondToken)}, now() + interval '1 day')`;
    cookie = `${SESSION_COOKIE_NAME}=${token}`;
    otherCookie = `${SESSION_COOKIE_NAME}=${secondToken}`;
    await query`INSERT INTO categories (id, name, type, sort_order) VALUES
      (gen_random_uuid(), 'Salário', 'income', 1), (gen_random_uuid(), 'Mercado', 'expense', 1)`;
    const [category] = await query`SELECT id FROM categories WHERE name = 'Mercado'`;
    categoryId = category.id;
  });

  after(async () => {
    await app?.close();
    await query?.end();
    await container?.stop();
  });

  it('bloqueia categorias sem sessão e filtra por tipo autenticado', async () => {
    expect((await app.inject({ method: 'GET', url: '/categories' })).statusCode).to.equal(401);
    const response = await app.inject({ method: 'GET', url: '/categories?type=expense', headers: { cookie } });
    expect(response.statusCode).to.equal(200);
    expect(response.json().map((entry: { name: string }) => entry.name)).to.deep.equal(['Mercado']);
  });

  it('carrega as categorias iniciais de forma idempotente', async () => {
    execFileSync(process.execPath, ['--import', 'tsx', 'src/db/seed-categories.ts'], { cwd: process.cwd(), env: { ...process.env, DATABASE_URL: container.getConnectionUri() } });
    execFileSync(process.execPath, ['--import', 'tsx', 'src/db/seed-categories.ts'], { cwd: process.cwd(), env: { ...process.env, DATABASE_URL: container.getConnectionUri() } });
    const [count] = await query`SELECT count(*)::int AS total FROM categories`;
    expect(count.total).to.equal(7);
  });

  it('cria, lista e resume lançamentos apenas para a conta autenticada', async () => {
    const payload = { type: 'expense', amountCents: 1299, description: 'Compra', occurredAt: '2026-12-21', categoryId };
    const created = await app.inject({ method: 'POST', url: '/transactions', headers: { cookie }, payload });
    expect(created.statusCode).to.equal(201);
    expect(created.json().occurredAt).to.equal(payload.occurredAt);
    expect((await app.inject({ method: 'GET', url: '/transactions?month=2026-12', headers: { cookie: otherCookie } })).json()).to.have.length(0);
    const summary = await app.inject({ method: 'GET', url: '/transactions/summary?month=2026-12', headers: { cookie } });
    expect(summary.json()).to.deep.equal({ incomeCents: 0, expenseCents: 1299, balanceCents: -1299 });
  });

  it('rejeita categoria incompatível com o tipo', async () => {
    const [income] = await query`SELECT id FROM categories WHERE name = 'Salário'`;
    const response = await app.inject({ method: 'POST', url: '/transactions', headers: { cookie }, payload: { type: 'expense', amountCents: 100, description: 'Inválido', occurredAt: '2026-12-01', categoryId: income.id } });
    expect(response.statusCode).to.equal(400);
  });

  it('edita e exclui somente o lançamento pertencente à conta autenticada', async () => {
    const created = await app.inject({ method: 'POST', url: '/transactions', headers: { cookie }, payload: { type: 'expense', amountCents: 250, description: 'Lanche', occurredAt: '2026-12-10', categoryId } });
    const id = created.json().id as string;
    const editPayload = { type: 'expense', amountCents: 350, description: 'Almoço', occurredAt: '2026-12-11', categoryId };
    expect((await app.inject({ method: 'PATCH', url: `/transactions/${id}`, headers: { cookie: otherCookie }, payload: editPayload })).statusCode).to.equal(404);
    const updated = await app.inject({ method: 'PATCH', url: `/transactions/${id}`, headers: { cookie }, payload: editPayload });
    expect(updated.statusCode).to.equal(200);
    expect(updated.json().description).to.equal('Almoço');
    expect((await app.inject({ method: 'DELETE', url: `/transactions/${id}`, headers: { cookie: otherCookie } })).statusCode).to.equal(404);
    expect((await app.inject({ method: 'DELETE', url: `/transactions/${id}`, headers: { cookie } })).statusCode).to.equal(204);
  });

  it('gerencia cartões sem permitir acesso cruzado entre usuários', async () => {
    const created = await app.inject({ method: 'POST', url: '/cards', headers: { cookie }, payload: { name: 'Cartão pessoal', closingDay: 20, dueDay: 28 } });
    expect(created.statusCode).to.equal(201);
    const id = created.json().id as string;
    expect((await app.inject({ method: 'GET', url: '/cards', headers: { cookie } })).json()).to.have.length(1);
    expect((await app.inject({ method: 'PATCH', url: `/cards/${id}`, headers: { cookie: otherCookie }, payload: { name: 'Outro', closingDay: 12, dueDay: 20 } })).statusCode).to.equal(404);
    expect((await app.inject({ method: 'PATCH', url: `/cards/${id}`, headers: { cookie }, payload: { name: 'Atualizado', closingDay: 21, dueDay: 29 } })).statusCode).to.equal(200);
    expect((await app.inject({ method: 'DELETE', url: `/cards/${id}`, headers: { cookie: otherCookie } })).statusCode).to.equal(404);
    expect((await app.inject({ method: 'DELETE', url: `/cards/${id}`, headers: { cookie } })).statusCode).to.equal(204);
  });

  it('associa compra ao ciclo do cartão e permite marcar a fatura como paga', async () => {
    const card = await app.inject({ method: 'POST', url: '/cards', headers: { cookie }, payload: { name: 'Fatura', closingDay: 20, dueDay: 28 } });
    const cardId = card.json().id as string;
    const purchase = await app.inject({ method: 'POST', url: '/transactions', headers: { cookie }, payload: { type: 'expense', amountCents: 5700, description: 'Compra no cartão', occurredAt: '2026-12-20', categoryId, cardId } });
    expect(purchase.statusCode).to.equal(201);
    expect(purchase.json().invoiceId).to.be.a('string');
    const invoices = await app.inject({ method: 'GET', url: `/cards/${cardId}/invoices?month=2026-12`, headers: { cookie } });
    expect(invoices.statusCode).to.equal(200);
    expect(invoices.json()[0]).to.include({ totalCents: 5700, status: 'open', periodEnd: '2026-12-20' });
    const id = invoices.json()[0].id as string;
    expect((await app.inject({ method: 'GET', url: `/invoices/${id}/transactions`, headers: { cookie } })).json()).to.have.length(1);
    const paid = await app.inject({ method: 'POST', url: `/invoices/${id}/pay`, headers: { cookie } });
    expect(paid.json().status).to.equal('paid');
  });
});
