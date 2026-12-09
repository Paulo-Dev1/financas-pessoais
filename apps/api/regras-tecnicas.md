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
- O login usa e-mail e senha; a senha deve ser armazenada somente como hash seguro.
- Rotas privadas devem passar por um middleware de autenticação que identifica o usuário antes do handler.
- O middleware deve rejeitar requisições sem sessão válida e disponibilizar o usuário autenticado ao restante da requisição.
- Consultas e alterações de dados devem filtrar pelo usuário autenticado, além de validar a entrada.
- Login e logout são responsabilidades da API; o frontend não acessa o banco diretamente.
- Organizar o código por domínio ou funcionalidade, mantendo regras de negócio fora dos handlers HTTP quando isso melhorar a clareza.
- Começar com uma estrutura pequena; adotar padrões adicionais de DDD apenas quando resolverem um problema real.
- A API é a única parte da aplicação que acessa o PostgreSQL.
- Usar migrations versionadas para mudanças no banco; não alterar o banco de produção manualmente.
- Não confiar em dados enviados pelo frontend: validar entradas na API e conferir a autorização para cada registro acessado.

## Execução com Docker

- A API e o PostgreSQL devem poder ser executados juntos pelo `docker-compose.yml` da raiz.
- O serviço `api` deve ser construído pelo `Dockerfile` da raiz, usando build multi-stage: dependências, compilação e uma imagem final de produção com apenas os artefatos e dependências necessários para executar.
- Dentro do Compose, a API deve escutar em `0.0.0.0:3333` e acessar o PostgreSQL pelo nome do serviço `postgres`, nunca por `localhost`.
- O serviço da API deve esperar o healthcheck do PostgreSQL antes de iniciar.
- Para iniciar ou reconstruir os containers, usar `docker compose up -d --build`. Para pará-los preservando os dados, usar `docker compose down`.
- Não iniciar também `pnpm dev:api` enquanto o serviço `api` do Compose estiver usando a porta 3333.
- Manter segredos em `.env` local, ignorado pelo Git; versionar somente `.env.example` com valores fictícios de desenvolvimento.

## Diretrizes

- Usar TypeScript estrito e evitar `any` quando houver uma alternativa tipada clara.
- Representar valores monetários com precisão de centavos; não usar ponto flutuante para cálculos de dinheiro.
- O frontend pode receber e exibir reais, mas converte para centavos inteiros antes de chamar a API.
- Manter credenciais e segredos em variáveis de ambiente, sem registrá-los no repositório.
- Instalar `@fastify/multipart` somente se surgir uma funcionalidade que aceite upload de arquivos.
- Manter documentação OpenAPI alinhada às rotas e schemas publicados.
- Adicionar dependências quando houver uma necessidade concreta do produto.
- Comentar o código novo em português, explicando o propósito de funções, decisões técnicas e regras de negócio; manter os comentários atualizados junto com a implementação.
