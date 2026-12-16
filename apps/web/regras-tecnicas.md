# Regras técnicas — Web

## Stack

- React
- TypeScript
- Vite
- Tailwind CSS usando `@tailwindcss/vite`
- Zod para validar dados de formulários e respostas recebidas da API
- pnpm como gerenciador de pacotes

## Organização e responsabilidades

- O app web é responsável pela interface e pela experiência de uso.
- O app deve ter telas de login e cadastro usando e-mail e senha.
- O cadastro solicita nome, e-mail, senha e confirmação de senha; validar a confirmação na interface e enviar à API somente nome, e-mail e senha.
- O frontend deve tratar a sessão recebida pela API e direcionar usuários não autenticados para o login.
- O frontend não deve armazenar senha nem decidir sozinho se uma rota privada pode ser acessada.
- Regras de negócio importantes devem ser validadas também pela API; validação no navegador serve para orientar a pessoa, não para proteger os dados.
- Validar entradas do usuário e dados externos com Zod antes de usá-los na interface.
- Manter os schemas do frontend alinhados com a API; a validação do frontend melhora a experiência, mas não substitui a validação do backend.
- A comunicação com o backend deve ocorrer pela API HTTP da aplicação.
- Não conectar o navegador diretamente ao PostgreSQL.
- Compartilhar tipos ou schemas com a API somente quando houver necessidade concreta e mantendo o pacote `packages/shared` independente de código específico do navegador ou do servidor.

## Diretrizes

- Priorizar uma interface responsiva, simples e acessível em celular e computador.
- Usar TypeScript e evitar `any` quando houver uma alternativa tipada clara.
- Manter componentes e código relacionados organizados por funcionalidade quando o app crescer.
- Não adicionar bibliotecas sem uma necessidade do produto.
- Ao criar uma funcionalidade ou corrigir um bug na interface, criar ou atualizar testes para o comportamento afetado e executar os testes relevantes antes de concluir.
- Preferir testes unitários e de componentes pequenos. Reservar testes E2E para fluxos essenciais da aplicação, adicionando uma ferramenta de navegador somente quando esses fluxos estiverem implementados.
- Manter os testes simples; usar mocks, stubs, spies ou fakes apenas quando ajudarem a isolar uma dependência ou verificar uma interação importante.
