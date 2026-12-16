# Orientações do projeto

- Mantenha o produto simples: registro manual de receitas e despesas, sem Open Finance ou cálculos de juros.
- Consulte `docs/regras-do-produto.md` ao alterar comportamento do produto.
- Consulte `apps/web/regras-tecnicas.md` para mudanças na interface e `apps/api/regras-tecnicas.md` para mudanças na API.
- O repositório usa pnpm workspaces. Adicione cada dependência ao pacote que a utiliza.
- O projeto usa Node.js 24. Ao adicionar uma funcionalidade ou corrigir um bug, crie ou atualize testes que cubram o comportamento; execute os testes relevantes antes de concluir a mudança.
- Mantenha os testes simples e próximos do código: Mocha para organizar/executar e Chai (`expect`) para asserções. Priorize testes unitários e de integração; adicione ferramentas como Testcontainers, cobertura, E2E e CI quando houver necessidade concreta.
- Em testes da API Fastify, prefira `app.inject()` para verificar endpoints sem iniciar um servidor HTTP real. Testes com banco devem usar um banco isolado de teste, nunca o banco local de desenvolvimento ou produção.
- Mantenha regras de negócio importantes na API; validações da interface são apenas uma ajuda para quem usa o app.
- Valores monetários: o frontend exibe reais, mas envia centavos inteiros; a API valida e o banco armazena centavos, nunca valores float.
- Autenticação: usuários entram com e-mail e senha; senhas ficam apenas como hash e rotas privadas passam pelo middleware da API.
- Use Docker Compose para executar o PostgreSQL e a API localmente. Não versione o arquivo `.env` nem credenciais reais.
- Prefira soluções pequenas e evite abstrações de DDD antes de existir uma necessidade concreta.
- Escreva comentários explicativos em português no código novo, esclarecendo o propósito de funções, decisões técnicas e regras de negócio para facilitar o aprendizado e a manutenção.
- Mantenha os comentários junto ao código que explicam e atualize-os quando a implementação mudar.
