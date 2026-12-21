import { expect } from 'chai';
import { describe, it } from 'mocha';
import { buildApp } from '../src/app.js';

describe('POST /auth/register', () => {
  it('exige nome, e-mail e senha no contrato da API', async () => {
    const app = buildApp({ logger: false });
    const response = await app.inject({
      method: 'POST',
      url: '/auth/register',
      payload: { email: 'ana@example.com', password: 'senha-segura' },
    });

    expect(response.statusCode).to.equal(400);
    await app.close();
  });

  it('rejeita nome com menos de dois caracteres', async () => {
    const app = buildApp({ logger: false });
    const response = await app.inject({
      method: 'POST',
      url: '/auth/register',
      payload: { name: 'A', email: 'ana@example.com', password: 'senha-segura' },
    });

    expect(response.statusCode).to.equal(400);
    await app.close();
  });
});
