# Finanças pessoais

Aplicação organizada como um workspace pnpm com a interface web, a API e um espaço para código compartilhado.

## Requisitos

- Node.js 24
- pnpm 11.25.0
- Docker com Docker Compose

## Primeira execução

Na primeira vez, configure o ambiente na raiz do projeto:

```sh
cp .env.example .env
pnpm install
```

Depois, construa a imagem e suba a API e o PostgreSQL:

```sh
docker compose up -d --build
```

Em outro terminal, inicie o frontend:

```sh
pnpm dev:web
```

Abra [http://localhost:5173](http://localhost:5173). A API fica disponível em [http://localhost:3333/health](http://localhost:3333/health).

## Execução diária

Depois da primeira execução, não é necessário reconstruir a imagem sempre. Em um terminal, suba os serviços Docker:

```sh
docker compose up -d
```

Em outro terminal, rode o frontend:

```sh
pnpm dev:web
```

Use `docker compose up -d --build` novamente quando alterar o `Dockerfile`, o `docker-compose.yml` ou dependências/código que precisam ser incorporados à imagem da API.

A API fica disponível em `http://127.0.0.1:3333`, com a rota `GET /health` e a documentação em `/reference/`. O PostgreSQL fica disponível apenas na máquina local, na porta definida por `POSTGRES_PORT` (5432 por padrão). A API se conecta ao banco pelo serviço `postgres` dentro do Compose.

A imagem usa um Dockerfile multi-stage: instala dependências e compila a API nas etapas de build; a imagem final contém apenas as dependências de produção e os arquivos compilados.

Os endpoints de autenticação ficam em `/auth/register`, `/auth/login`, `/auth/me` e `/auth/logout`. O cadastro recebe nome, e-mail e senha; a confirmação da senha é verificada no formulário e não é enviada à API. As rotas usam um cookie de sessão; a senha e o token da sessão não são expostos nas respostas.

Para parar a API e o banco sem apagar os dados:

```sh
docker compose down
```

Para apagar também os dados locais e começar com um banco vazio:

```sh
docker compose down -v
```

Esse último comando remove permanentemente o volume local do PostgreSQL.

O arquivo `.env` contém credenciais apenas para desenvolvimento local e é ignorado pelo Git. Não use essas credenciais em produção.

## Adicionar dependências

Adicione dependências ao pacote que vai utilizá-las:

```sh
pnpm --filter @financas-pessoais/web add nome-do-pacote
pnpm --filter @financas-pessoais/api add nome-do-pacote
pnpm --filter @financas-pessoais/shared add nome-do-pacote
```

## Testes

O projeto usa Node.js 24. Toda funcionalidade nova ou correção de bug deve incluir ou atualizar testes que cubram o comportamento alterado; execute os testes relevantes antes de concluir a mudança.

A estratégia é incremental e simples: priorizar testes unitários para regras isoladas, usar testes de integração para APIs e banco de dados, e manter poucos testes E2E para os fluxos principais. Na API Fastify, `app.inject()` permite testar requisições e respostas sem iniciar um servidor HTTP real. Testes de banco devem usar uma base isolada, nunca o banco de desenvolvimento ou produção.

Mocha será usado para organizar e executar os testes, e Chai (`expect`) para verificar resultados. Testcontainers, cobertura de código, testes de contrato, testes de performance e automação no GitHub Actions serão adicionados gradualmente quando forem úteis.

Para executar os testes configurados:

```sh
pnpm --filter @financas-pessoais/web test
```

Os testes de integração da API usam Testcontainers e precisam de Docker ativo. Eles iniciam um PostgreSQL temporário, aplicam as migrations e descartam o container ao final:

```sh
pnpm --filter @financas-pessoais/api test
```

O workflow do GitHub Actions executa typecheck, testes e builds da API e da interface em cada pull request e push para `main` ou `master`.

O E2E usa um PostgreSQL temporário em tmpfs e executa o fluxo de cadastro, lançamento, resumo e saída:

```sh
pnpm --filter @financas-pessoais/web test:e2e
```

## Migrations da API

Os comandos do banco ficam no pacote da API:

```sh
pnpm --filter @financas-pessoais/api db:generate
pnpm --filter @financas-pessoais/api db:migrate
```

`db:generate` cria os arquivos SQL a partir do schema Drizzle. `db:migrate` aplica esses arquivos ao PostgreSQL configurado em `DATABASE_URL`. Para abrir o Drizzle Studio, use `pnpm --filter @financas-pessoais/api db:studio`.
