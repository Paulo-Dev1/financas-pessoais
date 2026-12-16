import { expect } from 'chai';
import { describe, it } from 'mocha';
import { AuthApiError, createAuthApi } from '../src/auth/authApi.js';

const user = { id: '0194c84b-cc90-7e53-a94a-4685be592c73', email: 'ana@example.com' };

describe('cliente da API de autenticação', () => {
  it('envia credenciais no login e inclui o cookie da sessão', async () => {
    let requestUrl = '';
    let requestInit: RequestInit | undefined;
    const api = createAuthApi('http://api.test', async (input, init) => {
      requestUrl = String(input);
      requestInit = init;
      return new Response(JSON.stringify({ user }), { status: 200 });
    });

    const result = await api.login({ email: user.email, password: 'senha-segura' });

    expect(requestUrl).to.equal('http://api.test/auth/login');
    expect(requestInit?.credentials).to.equal('include');
    expect(requestInit?.method).to.equal('POST');
    expect(JSON.parse(String(requestInit?.body))).to.deep.equal({ email: user.email, password: 'senha-segura' });
    expect(result).to.deep.equal(user);
  });

  it('usa o endpoint de cadastro sem acrescentar dados que a API não aceita', async () => {
    let requestUrl = '';
    const api = createAuthApi('http://api.test', async (input) => {
      requestUrl = String(input);
      return new Response(JSON.stringify({ user }), { status: 201 });
    });

    expect(await api.register({ email: user.email, password: 'senha-segura' })).to.deep.equal(user);
    expect(requestUrl).to.equal('http://api.test/auth/register');
  });

  it('retorna erro tipado quando as credenciais são rejeitadas', async () => {
    const api = createAuthApi('http://api.test', async () => new Response(
      JSON.stringify({ message: 'Invalid email or password' }),
      { status: 401 },
    ));

    try {
      await api.login({ email: user.email, password: 'senha-incorreta' });
      throw new Error('O login deveria ter sido rejeitado.');
    } catch (error) {
      expect(error).to.be.instanceOf(AuthApiError);
      expect((error as AuthApiError).status).to.equal(401);
    }
  });
});
