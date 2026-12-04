# Finanças pessoais

Aplicação organizada como um workspace pnpm com a interface web, a API e um espaço para código compartilhado.

## Requisitos

- Node.js 22 ou superior
- pnpm 11.25.0
- Docker com Docker Compose

## Iniciar o PostgreSQL local

Na primeira vez, crie seu arquivo local de configuração:

```sh
cp .env.example .env
```

Suba o banco em segundo plano:

```sh
docker compose up -d
```

O banco fica disponível apenas na máquina local, na porta definida por `POSTGRES_PORT` (5432 por padrão). Os dados permanecem no volume `postgres_data` quando o container é parado.

Para parar o container sem apagar os dados:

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

## Adicionar dependências

Adicione dependências ao pacote que vai utilizá-las:

```sh
pnpm --filter @financas-pessoais/web add nome-do-pacote
pnpm --filter @financas-pessoais/api add nome-do-pacote
pnpm --filter @financas-pessoais/shared add nome-do-pacote
```
