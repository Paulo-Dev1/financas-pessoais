# Regras do produto

## Objetivo

Ajudar pessoas a registrar e entender o dinheiro que entra e sai, sem conectar às contas bancárias por Open Finance.

## Princípios

- O registro das movimentações é manual.
- A experiência deve ser simples e funcionar bem no celular e no computador.
- O usuário deve conseguir entender quanto recebeu, quanto gastou e quanto sobrou no período.
- Não calcular juros, recomendar investimentos ou oferecer funcionalidades financeiras avançadas.
- Cada usuário só pode acessar os próprios dados.

## Usuários e login

- O cadastro de cada conta solicita nome, e-mail, senha e confirmação de senha; o e-mail é único.
- A confirmação de senha deve ser igual à senha e serve apenas para validar o formulário, sem ser enviada ou armazenada.
- O usuário precisa estar autenticado para acessar receitas, despesas, categorias e demais dados pessoais.
- O usuário pode entrar e sair da conta.
- O sistema deve informar credenciais inválidas sem revelar se o e-mail existe.
- Senhas nunca são armazenadas ou exibidas em texto aberto.
- A sessão do usuário pode ser encerrada e deve deixar de autorizar novas requisições.

## Movimentações

- Uma movimentação é uma entrada ou uma despesa.
- Toda movimentação deve ter valor, data e descrição.
- Toda movimentação deve pertencer a uma categoria.
- O usuário pode consultar, criar, editar e excluir suas movimentações.
- Valores devem ser tratados como moeda, com precisão adequada para centavos.
- O resumo do período calcula entradas, despesas e saldo: entradas menos despesas.

## Categorias

- O sistema deve oferecer categorias iniciais, como mercado, alimentação, transporte, moradia, saúde, lazer e salário.
- O usuário pode escolher uma categoria ao registrar uma movimentação.
- Categorias de entrada e de despesa podem ser apresentadas separadamente.

## Cartões e faturas

- Uma compra no cartão de crédito é uma despesa associada a um cartão.
- A compra deve aparecer na fatura correspondente conforme as datas de fechamento e vencimento configuradas no cartão.
- O usuário deve poder consultar o total e a lista de compras de cada fatura.
- A primeira versão deve mostrar valores e status da fatura sem calcular juros ou encargos.
- Parcelamento pode ser incluído depois do fluxo básico de compras e faturas.

### Regra de fechamento da primeira versão

- A compra feita no próprio dia de fechamento entra na fatura que fecha nesse dia.
- Compras feitas depois do dia de fechamento entram na fatura seguinte.
- O vencimento é apresentado conforme o dia configurado no cartão, ajustado ao último dia quando o mês não tiver esse dia.
- O pagamento é apenas uma marcação manual; não existe cobrança, juros ou encargos calculados.

## Privacidade e segurança

- O produto não solicita credenciais bancárias nem se conecta a instituições financeiras.
- Toda leitura ou alteração de dados deve verificar a identidade e a autorização do usuário.
- Senhas e segredos não devem ser armazenados em texto aberto nem enviados ao repositório.
- Dados de um usuário nunca podem aparecer nas consultas de outro usuário.

## Fora do escopo inicial

- Integração com Open Finance ou importação automática de extratos.
- Cálculo de juros, encargos ou recomendações financeiras.
- Orçamentos complexos, investimentos ou controle de patrimônio.

## Etapas sugeridas

1. Cadastro manual de entradas e despesas.
2. Categorias e resumo mensal.
3. Cadastro de cartões e acompanhamento de faturas.
4. Parcelamento de compras, após validar o fluxo básico.
