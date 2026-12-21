import { expect } from 'chai';
import { describe, it } from 'mocha';
import { AuthApiError, createAuthApi } from '../src/auth/authApi.js';
import { registerSchema } from '../src/components/auth/types.js';

const user = { id: '0194c84b-cc90-7e53-a94a-4685be592c73', name: 'Ana Souza', email: 'ana@example.com' };

describe('cliente da API de autenticação', () => {
  it('exige nome e confirmação igual à senha no formulário de cadastro', () => {
    const validRegistration = {
      name: 'Ana Souza',
      email: user.email,
      password: 'senha-segura',
      confirmPassword: 'senha-segura',
    };

    expect(registerSchema.safeParse(validRegistration).success).to.equal(true);
    expect(registerSchema.safeParse({ ...validRegistration, confirmPassword: 'outra-senha' }).success).to.equal(false);
    expect(registerSchema.safeParse({ ...validRegistration, name: ' ' }).success).to.equal(false);
  });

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

  it('envia nome, e-mail e senha no cadastro sem enviar a confirmação', async () => {
    let requestUrl = '';
    let requestInit: RequestInit | undefined;
    const api = createAuthApi('http://api.test', async (input, init) => {
      requestUrl = String(input);
      requestInit = init;
      return new Response(JSON.stringify({ user }), { status: 201 });
    });

    expect(await api.register({ name: user.name, email: user.email, password: 'senha-segura' })).to.deep.equal(user);
    expect(requestUrl).to.equal('http://api.test/auth/register');
    expect(JSON.parse(String(requestInit?.body))).to.deep.equal({ name: user.name, email: user.email, password: 'senha-segura' });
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
