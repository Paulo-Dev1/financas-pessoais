---
name: "Finanças Pessoais — Warm Sage"
description: "Sistema de design acolhedor, legível e estruturado para o aplicativo web de finanças pessoais manuais em português do Brasil."
---

## Overview

O sistema de design **Warm Sage** foi criado para o aplicativo **Finanças Pessoais**, um produto de controle financeiro manual que ajuda pessoas a registrar receitas e despesas e entender quanto receberam, gastaram e sobrou no mês. A interface é simples, acolhedora e confiável, evitando a frieza de bancos tradicionais e o excesso de gráficos.

A estética combina clareza editorial com organização cotidiana: superfícies em papel quente (`#F9FAF6`), verde-sálvia profundo para confiança e entradas (`#14422D`), e terracota suave como acento de atenção e despesas (`#994703`), sempre acompanhados de ícones e rótulos textuais para nunca depender apenas da cor.

## Colors

A paleta **Warm Sage** usa camadas tonais claras e neutras para reduzir o cansaço visual, com alto contraste WCAG AA em todos os textos e valores monetários.

- **Primary (Verde-Sálvia Profundo):** Ações principais, navegação ativa e identidade do produto.
- **Secondary (Terracota Quente):** Destaques contextuais, alertas suaves e acentos secundários.
- **Income / Expense:** Tokens semânticos dedicados para diferenciar receitas (`income`) e despesas (`expense`) em cartões, listas e distintivos, sempre combinados com ícones direcionais (`arrow_upward` / `arrow_downward`) e sinais (`+` / `-`).

```yaml
colors:
  income: "#14422D"
  on-income: "#FFFFFF"
  income-container: "#CAFCDD"
  on-income-container: "#002112"
  expense: "#BA1A1A"
  on-expense: "#FFFFFF"
  expense-container: "#FFEDEA"
  on-expense-container: "#410002"
  warning: "#994703"
  on-warning: "#FFFFFF"
  warning-container: "#FFEDE5"
  on-warning-container: "#321200"
  light:
    primary: "#14422D"
    on-primary: "#FFFFFF"
    primary-container: "#2D5A43"
    on-primary-container: "#FFFFFF"
    secondary: "#994703"
    on-secondary: "#FFFFFF"
    secondary-container: "#FFDBC9"
    on-secondary-container: "#321200"
    tertiary: "#5B2D2F"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FFDADA"
    on-tertiary-container: "#350F12"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#410002"
    background: "#F9FAF6"
    on-background: "#1A1C1A"
    surface: "#F9FAF6"
    surface-dim: "#D9DAD7"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F3F4F0"
    surface-container: "#EDEEEA"
    surface-container-high: "#E7E9E5"
    surface-container-highest: "#E2E3DF"
    on-surface: "#1A1C1A"
    surface-variant: "#DDE5DD"
    on-surface-variant: "#414943"
    outline: "#717973"
    outline-variant: "#C0C9C1"
    inverse-surface: "#2E312F"
    inverse-on-surface: "#F0F1ED"
    inverse-primary: "#A1D1B4"
  dark:
    primary: "#A1D1B4"
    on-primary: "#063824"
    primary-container: "#2D5A43"
    on-primary-container: "#FFFFFF"
    secondary: "#FFB68C"
    on-secondary: "#532200"
    secondary-container: "#964400"
    on-secondary-container: "#FFEDE5"
    tertiary: "#FAB5B6"
    on-tertiary: "#4F2325"
    tertiary-container: "#764345"
    on-tertiary-container: "#FFDADA"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#111412"
    on-background: "#E2E3DF"
    surface: "#111412"
    surface-dim: "#111412"
    surface-bright: "#373A37"
    surface-container-lowest: "#0C0F0D"
    surface-container-low: "#1A1C1A"
    surface-container: "#1E201E"
    surface-container-high: "#282B28"
    surface-container-highest: "#333533"
    on-surface: "#E2E3DF"
    surface-variant: "#414943"
    on-surface-variant: "#C0C9C1"
    outline: "#8B938C"
    outline-variant: "#414943"
    inverse-surface: "#E2E3DF"
    inverse-on-surface: "#2E312F"
    inverse-primary: "#3A674F"
```

## Typography

A tipografia equilibra clareza humana e precisão numérica: **DM Sans** conduz títulos e valores em destaque, **Commissioner** garante leitura confortável em listas, formulários e rótulos no celular e no computador, e **DM Mono** atende códigos ou referências tabulares quando necessário. Todos os valores em reais (`R$`) devem usar `tabular-nums` para alinhamento vertical.

```yaml
typography:
  display-md:
    fontFamily: "DM Sans"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.5px
  display-md-mobile:
    fontFamily: "DM Sans"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "DM Sans"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "DM Sans"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "DM Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Commissioner"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Commissioner"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Commissioner"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Commissioner"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Commissioner"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-sm:
    fontFamily: "DM Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

O layout segue uma grade fluida no celular (margens de `16px`, navegação inferior fixa) e uma grade estruturada com largura máxima de `1120px` no computador (barra lateral fixa à esquerda e área principal confortável). O ritmo usa múltiplos de `4px` e `8px`, com densidade equilibrada (`16px` a `24px` entre blocos) para facilitar a leitura rápida de listas financeiras.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 32px
  page-margin: 24px
```

## Elevation & Depth

A hierarquia visual apoia-se em **camadas tonais e bordas sutis de `1px`** (`outline-variant`), sem sombras pesadas ou efeitos de vidro (`backdrop-blur`). Cartões principais usam `surface-container-lowest` (`#FFFFFF`) sobre o fundo `surface` (`#F9FAF6`), enquanto áreas secundárias e cabeçalhos de tabela usam `surface-container-low` (`#F3F4F0`). Diálogos de confirmação e modais usam elevação limpa com contorno definido e sobreposição escurecida discreta.

## Shapes

O sistema adota a linguagem **Structured Compact**: cartões com cantos de `8px`, campos e botões com `6px` e pílulas de filtro ou status com `9999px`. Essa geometria transmite organização prática e familiaridade sem parecer rígida ou burocrática.

```yaml
rounded:
  sm: 4px
  DEFAULT: 6px
  md: 8px
  lg: 12px
  full: 9999px
```

## Motion & Micro-interaction

As transições são rápidas, discretas e previsíveis, respeitando `prefers-reduced-motion`. Apenas `transform`, `opacity` e cores são animados.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tom de voz:** Claro, acolhedor e direto. Explica o que está acontecendo sem jargão bancário ("Saldo do mês", nunca "Fluxo de caixa líquido").
- **Capitalização:** Sentence case em títulos, botões e rótulos ("Adicionar movimentação", "Fatura aberta").
- **Terminologia fixa:** Sempre usar **Receita**, **Despesa**, **Saldo**, **Movimentação**, **Cartão**, **Fatura** e **Categoria**. Nunca sugerir sincronização automática, Open Finance ou investimentos.
- **Rótulos de ação:** Verbos claros no infinitivo ou imperativo ("Adicionar movimentação", "Registrar compra", "Excluir registro").
- **Estados vazios:** Explicam o motivo e oferecem a ação principal logo abaixo ("Nenhuma movimentação registrada neste mês. Adicione sua primeira receita ou despesa.").
- **Formatação:** Valores em reais no padrão brasileiro (`R$ 3.450,00`, `+ R$ 5.200,00`, `- R$ 184,90`) e datas em `dd/mm/aaaa` ou `14 de dez.`

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
