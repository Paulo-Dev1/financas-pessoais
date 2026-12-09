# Finanças pessoais

Aplicação organizada como um workspace pnpm com a interface web, a API e um espaço para código compartilhado.

## Requisitos

- Node.js 22 ou superior
- pnpm 11.25.0
- Docker com Docker Compose

## Iniciar a API e o PostgreSQL com Docker

Na primeira vez, crie seu arquivo local de configuração:

```sh
cp .env.example .env
```

Construa a imagem da API e suba os dois serviços em segundo plano:

```sh
docker compose up -d --build
```

A API fica disponível em `http://127.0.0.1:3333`, com a rota `GET /health` e a documentação em `/reference/`. O PostgreSQL fica disponível apenas na máquina local, na porta definida por `POSTGRES_PORT` (5432 por padrão). A API se conecta ao banco pelo serviço `postgres` dentro do Compose.

A imagem usa um Dockerfile multi-stage: instala dependências e compila a API nas etapas de build; a imagem final contém apenas as dependências de produção e os arquivos compilados.

Se preferir executar a API diretamente no computador durante o desenvolvimento, use `pnpm dev:api` e mantenha o PostgreSQL no Compose. Não inicie essa API local ao mesmo tempo que o serviço `api` do Compose, pois ambos usam a porta 3333.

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

## Instalar dependências

Na raiz do projeto:

```sh
pnpm install
```

## Iniciar os aplicativos

Depois que os respectivos aplicativos forem configurados:

```sh
pnpm dev:web
pnpm dev:api
```

Os comandos da raiz encaminham a execução ao pacote `apps/web` ou `apps/api`. Para iniciar os dois em terminais separados, execute um comando em cada terminal.

A API inicia por padrão em `http://127.0.0.1:3333`. A rota `GET /health` informa se ela está respondendo, e a documentação interativa fica em `/reference`. A conexão com o PostgreSQL é configurada por `DATABASE_URL`.

## Adicionar dependências

Adicione dependências ao pacote que vai utilizá-las:

```sh
pnpm --filter @financas-pessoais/web add nome-do-pacote
pnpm --filter @financas-pessoais/api add nome-do-pacote
pnpm --filter @financas-pessoais/shared add nome-do-pacote
```

## Migrations da API

Os comandos do banco ficam no pacote da API:

```sh
pnpm --filter @financas-pessoais/api db:generate
pnpm --filter @financas-pessoais/api db:migrate
```

`db:generate` cria os arquivos SQL a partir do schema Drizzle. `db:migrate` aplica esses arquivos ao PostgreSQL configurado em `DATABASE_URL`. Para abrir o Drizzle Studio, use `pnpm --filter @financas-pessoais/api db:studio`.
