# Regras técnicas — API

## Stack

- Node.js
- TypeScript
- Fastify
- PostgreSQL
- Drizzle ORM e Drizzle Kit para schema e migrations
- `postgres` como driver PostgreSQL
- Zod com `fastify-type-provider-zod` para validação e schemas da API
- Scalar para consultar a documentação OpenAPI
- pnpm como gerenciador de pacotes

## Organização e responsabilidades

- A API é responsável por autenticação, autorização, validação e aplicação das regras de negócio.
- Organizar o código por domínio ou funcionalidade, mantendo regras de negócio fora dos handlers HTTP quando isso melhorar a clareza.
- Começar com uma estrutura pequena; adotar padrões adicionais de DDD apenas quando resolverem um problema real.
- A API é a única parte da aplicação que acessa o PostgreSQL.
- Usar migrations versionadas para mudanças no banco; não alterar o banco de produção manualmente.
- Não confiar em dados enviados pelo frontend: validar entradas na API e conferir a autorização para cada registro acessado.

## Diretrizes

- Usar TypeScript estrito e evitar `any` quando houver uma alternativa tipada clara.
- Representar valores monetários com precisão de centavos; não usar ponto flutuante para cálculos de dinheiro.
- Manter credenciais e segredos em variáveis de ambiente, sem registrá-los no repositório.
- Instalar `@fastify/multipart` somente se surgir uma funcionalidade que aceite upload de arquivos.
- Manter documentação OpenAPI alinhada às rotas e schemas publicados.
- Adicionar dependências quando houver uma necessidade concreta do produto.
