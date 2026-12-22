# Sistema Integrado SMAS-Rio

Portal web institucional da **Secretaria Municipal de Assistência Social da Prefeitura da Cidade do Rio de Janeiro (SMAS-Rio)** para acesso unificado a painéis de monitoramento georreferenciados, formulários eletrônicos, bases de dados e documentação técnica das áreas de atuação da Secretaria.

---

## Sumário

1. [Visão Geral e Objetivo Institucional](#visão-geral-e-objetivo-institucional)
2. [Stack Tecnológica e Dependências](#stack-tecnológica-e-dependências)
3. [Arquitetura de Pastas e Arquivos](#arquitetura-de-pastas-e-arquivos)
4. [Mapa Completo de Rotas e Funcionalidades](#mapa-completo-de-rotas-e-funcionalidades)
5. [Sistema de Design, Temas e Contraste WCAG](#sistema-de-design-temas-e-contraste-wcag)
6. [Motor de Acessibilidade (a11y) e UX](#motor-de-acessibilidade-a11y-e-ux)
7. [Guia de Desenvolvimento Local e Build](#guia-de-desenvolvimento-local-e-build)
8. [Como Adicionar ou Atualizar Rotas e Links](#como-adicionar-ou-atualizar-rotas-e-links)
9. [Deploy e CI/CD (Firebase Hosting & GitHub Actions)](#deploy-e-cicd-firebase-hosting--github-actions)
10. [Contatos Institucionais](#contatos-institucionais)

---

## Visão Geral e Objetivo Institucional

O **Sistema Integrado SMAS-Rio** atua como ponto único de entrada para equipes técnicas, gestores e unidades da assistência social do município do Rio de Janeiro. O portal organiza e direciona o acesso às ferramentas oficiais hospedadas em plataformas externas e internas:

- **SIURB / ArcGIS Experience Builder, Dashboards e WebAppViewer**: painéis de monitoramento, edição cadastral (CTR/GRR), mapas de gestão e extração de bases de dados.
- **ArcGIS Survey123**: formulários eletrônicos de registro operacional (Cartão Protege SUAS, Cadastro Único, Profissionais, Ações, Entrevistas em Domicílio).
- **Diário Oficial do Município (D.O. Rio / doweb)**: decretos e resoluções normativas.
- **Google Drive / Google Docs**: boletins técnicos, bibliografia básica, procedimentos operacionais, matrizes de responsabilidade e manuais de instalação.
- **Portal Gov.br (MDS) e ArcGIS Hub (Censo Poprua)**: referências externas de políticas públicas e censitárias.

As funcionalidades estão estruturadas em **quatro áreas principais**:

1. **Proteção Social Básica (PSB)**
2. **Proteção Social Especial (PSE)**
3. **Cadastro Único (CadÚnico)**
4. **Vigilância Socioassistencial**

---

## Stack Tecnológica e Dependências

| Camada | Tecnologia / Pacote | Versão | Uso no Projeto |
| :--- | :--- | :--- | :--- |
| **Framework** | `next` (App Router) | `15.2.4` | Roteamento baseado em arquivos e API routes autenticadas |
| **Autenticação** | Google Identity Services + `google-auth-library` | — | Validação segura do ID token no servidor |
| **Sessões** | `better-sqlite3` | `^13.2.0` | Usuários e hash das sessões em SQLite WAL |
| **UI Runtime** | `react` / `react-dom` | `^19` | Server Components por padrão e Client Components para interatividade |
| **Linguagem** | `typescript` | `^5` | Tipagem estrita (`strict: true`) com alias `@/*` |
| **Estilização** | `tailwindcss` + `tailwindcss-animate` | `^3.4.17` / `^1.0.7` | Design tokens via variáveis CSS RGB e variante customizada `hc:` |
| **Primitivos a11y** | `@radix-ui/react-dialog`, `react-popover`, `react-switch`, `react-accordion` | Radix UI | Gaveta mobile (`Sheet`), menu de acessibilidade (`Popover`), interruptores (`Switch`) |
| **Ícones** | `lucide-react` | `^0.454.0` | Iconografia semântica consistente com `aria-hidden="true"` |
| **Utilitários CSS** | `class-variance-authority`, `clsx`, `tailwind-merge` | `^0.7.1` / `^2.1.1` / `^2.5.5` | Composição de classes via `cn()` em `lib/utils.ts` |

> **Observação sobre fontes:** O projeto utiliza uma pilha de fontes de sistema (`ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif`) configurada em `tailwind.config.ts`, eliminando dependência de CDNs externas em tempo de build.

---

## Arquitetura de Pastas e Arquivos

```text
webapp-rj-smas/
├── .github/
│   └── workflows/
│       └── firebase-deploy.yml          # CI/CD: build Next.js + deploy automático na branch main
├── app/
│   ├── globals.css                      # Tokens RGB (light, dark, .hc, .dark.hc), tipografia e regras a11y
│   ├── layout.tsx                       # RootLayout (Server Component), metadata, anti-FOUC script, PreferencesProvider + AppShell
│   ├── not-found.tsx                    # Página 404 personalizada com retorno para "/"
│   ├── page.tsx                         # Rota "/" -> <HomePage />
│   ├── homepage/
│   │   └── page.tsx                     # Rota legada "/homepage" -> <HomePage />
│   ├── psb/
│   │   ├── page.tsx                     # Índice de Proteção Social Básica ("/psb")
│   │   ├── emergencia/page.tsx          # Subpágina Emergência Socioassistencial ("/psb/emergencia")
│   │   ├── cartao/page.tsx              # Subpágina Cartão Protege SUAS ("/psb/cartao")
│   │   └── docs/page.tsx                # Subpágina Documentação PSB ("/psb/docs")
│   ├── pse/
│   │   ├── page.tsx                     # Índice de Proteção Social Especial ("/pse")
│   │   ├── abordagem/page.tsx           # Subpágina Abordagem Social ("/pse/abordagem")
│   │   └── gestao/page.tsx              # Subpágina Gestão de Vagas ("/pse/gestao")
│   ├── cad/
│   │   ├── page.tsx                     # Índice de Cadastro Único ("/cad")
│   │   └── forms/page.tsx               # Subpágina Formulários CadÚnico ("/cad/forms")
│   └── vigilancia/
│       └── page.tsx                     # Índice de Vigilância Socioassistencial ("/vigilancia")
├── components/
│   ├── Footer.tsx                       # Rodapé institucional com links mailto/tel e endereço
│   ├── preferences-provider.tsx         # Contexto de tema, alto contraste e escala de fonte (localStorage)
│   ├── layout/
│   │   ├── app-shell.tsx                # Shell único: skip link, Header, sidebar fixa/recolhível, Sheet mobile e main#conteudo
│   │   ├── header.tsx                   # Barra superior fixa com logo adaptativa ao tema, AccessibilityMenu e alternador claro/escuro
│   │   ├── sidebar-nav.tsx              # Menu lateral hierárquico por seções com indicador ativo e badges "Em breve"
│   │   └── accessibility-menu.tsx       # Popover com A−/A+, Alto Contraste, Tema Escuro e Restaurar padrão
│   ├── ui-kit/
│   │   ├── action-group-card.tsx        # Card com lista explícita de links de ação (substitui overlays de hover)
│   │   ├── card-grid.tsx                # Grid semântico (<ul role="list">) responsivo (2, 3 ou 4 colunas)
│   │   ├── link-card.tsx                # Card acessível com Link/âncora real ou estado desabilitado "Em breve"
│   │   ├── page-header.tsx              # Cabeçalho de página com trilha de navegação (breadcrumbs), eyebrow, H1 e descrição
│   │   ├── section-heading.tsx          # Cabeçalho de seção (H2) com descrição opcional
│   │   └── segmented-control.tsx        # Controle segmentado acessível (role="radiogroup", navegação por setas)
│   ├── pages/
│   │   ├── home-page.tsx                # Conteúdo da página inicial (hero institucional + visão por área)
│   │   ├── section-index.tsx            # Template reutilizável para páginas de índice de área
│   │   ├── emergencia-page.tsx          # Conteúdo de /psb/emergencia
│   │   ├── cartao-protege-page.tsx      # Conteúdo de /psb/cartao
│   │   ├── documentacao-page.tsx        # Conteúdo de /psb/docs
│   │   ├── abordagem-social-page.tsx    # Conteúdo interativo (2025/2024) de /pse/abordagem
│   │   ├── gestao-vagas-page.tsx        # Conteúdo interativo (Adultos / Crianças e Adolescentes) de /pse/gestao
│   │   └── formularios-page.tsx         # Conteúdo de /cad/forms
│   └── ui/                              # Componentes base shadcn/Radix (Sheet, Popover, Switch, Accordion, etc.)
├── lib/
│   ├── navigation.ts                    # Fonte única de verdade: NAV_SECTIONS, HOME, normalizePathname, isActive, getBreadcrumbs
│   └── utils.ts                         # Helper cn() (clsx + tailwind-merge)
├── public/
│   ├── favicon.ico
│   ├── logo-prefeitura.png              # Logo exibida no tema claro
│   └── logo-prefeitura-escuro.png       # Logo exibida no tema escuro
├── .firebaserc                          # Projeto Firebase padrão: rj-smas-6f32a (target: rj-smas)
├── firebase.json                        # Configuração do Firebase Hosting apontando public: "out"
├── next.config.mjs                      # output: 'export', images.unoptimized: true, allowedDevOrigins
├── tailwind.config.ts                   # Mapeamento de cores RGB, variante hc:, fonte de sistema e animações
├── tsconfig.json                        # Strict TypeScript com paths @/*
├── index.html                           # Artefato inicial legado do firebase init (não utilizado no deploy de out/)
└── 404.html                             # Artefato inicial legado do firebase init (o Next gera out/404.html)
```

> **Nota sobre `index.html` e `404.html` na raiz:** Esses dois arquivos pertencem ao scaffold inicial do `firebase init`. Em produção, o Firebase Hosting publica exclusivamente a pasta `out/` gerada pelo `next build` (conforme `firebase.json`), onde `out/index.html` e `out/404.html` são produzidos pelo Next.js a partir de `app/page.tsx` e `app/not-found.tsx`.

---

## Mapa Completo de Rotas e Funcionalidades

Todas as rotas são pré-renderizadas estaticamente no build (`output: 'export'`). O roteamento e a árvore de breadcrumbs são centralizados em `lib/navigation.ts` (`NAV_SECTIONS`).

### Tabela de Rotas

| Rota | Título / Página | Tipo | Descrição |
| :--- | :--- | :--- | :--- |
| `/` | Início | Server | Página inicial com hero institucional e cards de visão geral das 4 áreas |
| `/homepage` | Início (compatibilidade) | Server | Rota legada preservada renderizando `<HomePage />`; tratada como `/` nos breadcrumbs |
| `/psb` | Proteção Social Básica | Server | Índice da PSB com links para subpáginas e portal externo do MDS |
| `/psb/emergencia` | Emergência Socioassistencial | Server | Ferramentas e painéis de emergência socioassistencial (itens em implantação) |
| `/psb/cartao` | Cartão Protege SUAS | Server | Ferramentas Survey123/SIURB e documentação legal (Decreto, Resolução, Procedimento) |
| `/psb/docs` | Documentação (PSB) | Server | Pastas do Google Drive (Bibliografia, Procedimento Operacional, Matriz, Plano Verão) |
| `/pse` | Proteção Social Especial | Server | Índice da PSE com links para Abordagem Social, Gestão de Vagas e Censo Poprua |
| `/pse/abordagem` | Abordagem Social | Client | Ficha de preenchimento 2025, painéis por ano (`2025` / `2024`) e download de base |
| `/pse/gestao` | Gestão de Vagas | Client | Dados Gerais (`2025`/`2024`), painéis por público (`Adultos` / `Crianças e Adolescentes`) e ferramentas |
| `/cad` | Cadastro Único | Server | Índice do CadÚnico com painéis SIURB, edição CTR, formulários e download de base |
| `/cad/forms` | Formulários (CadÚnico) | Server | Acesso direto aos 4 formulários no ArcGIS Survey123 |
| `/vigilancia` | Vigilância Socioassistencial | Server | Índice dedicado aos Boletins Técnicos da Vigilância Socioassistencial |
| `/_not-found` | Página não encontrada (`404.html`) | Server | Página de erro 404 com retorno direto para `/` |

### Detalhamento por Página e Status dos Links

#### 1. Proteção Social Básica (`/psb`)
- **Emergência Socioassistencial** (`/psb/emergencia`)
  - *Painéis de Monitoramento 2025*, *Mapa de Gestão Territorial*, *Edição de Dados*, *Consulta de Famílias e Download* e *Painéis de Monitoramento - Dados Históricos*: marcados como **`Em breve`** (`href: ""`, aguardando disponibilização dos links finais).
- **Cartão Protege SUAS** (`/psb/cartao`)
  - *Ferramentas (ativas)*: Declaração Recebimento Cartão Protege SUAS (Survey123), Painel de Monitoramento (SIURB), Edição de Dados GRR (SIURB), Consulta de Cartões e Download (SIURB).
  - *Documentação (ativa)*: Decreto Nº 50.743 de 05/05/2022 (`doweb.rio`), Resolução Nº 134 de 21/09/2022 (`doweb.rio`), Procedimento Operacional (Google Docs).
- **Demandas Habitacionais** (`https://www.gov.br/mds/pt-br/acoes-e-programas/assistencia-social`) — link externo ativo.
- **Documentação** (`/psb/docs`)
  - *Bibliografia Básica*, *Procedimento Operacional*, *Matriz de Responsabilidade* e *Plano Verão* — links ativos para pastas no Google Drive.

#### 2. Proteção Social Especial (`/pse`)
- **Abordagem Social** (`/pse/abordagem`)
  - *Card destacado ativo*: Preenchimento Abordagem Social 2025 (SIURB Experience Builder).
  - *Painéis de Monitoramento (`2025` ativos)*: Abordagem Social 2025, Painel Geral de Atendimentos, Coordenadoria (CTPR), CREAS e Centro Pop.
  - *Painéis de Monitoramento (`2024`)*: todos os 5 painéis marcados como **`Em breve`** (`href: ""` aguardando links).
  - *Ferramentas*: Download da Base de Dados (SIURB WebAppViewer ativo) e Documentação (**`Em breve`**, `href: ""`).
- **Gestão de Vagas** (`/pse/gestao`)
  - *Dados Gerais*: Dados Gerais Acolhimento 2025 (SIURB Dashboard ativo) e Dados Gerais Acolhimento 2024 (**`Em breve`**, `href: ""`).
  - *Painéis por Público — Adultos (ativos)*:
    - Grupo **Abordagem Social**: Painel de Vagas e Painel Geral de Usuários (SIURB).
    - Grupo **Unidades de Acolhimento**: Painel de Confirmação e Monitoramento de Ocupação (SIURB).
    - Card direto: Painel Geral de Vagas (SIURB).
  - *Painéis por Público — Crianças e Adolescentes*: 6 grupos (*Relação de Usuários*, *Taxa de Ocupação nas U.A*, *Perfil Geral*, *Documentos e Escolaridade*, *Renda*, *Resultados e Avanços*) com ações marcadas como **`Em breve`** (placeholders `link*.com` substituídos por `""` com `// TODO: link real pendente`).
  - *Ferramentas / Documentação*: Download da Base de Dados (ativo), Instruções de Uso (**`Em breve`**) e Instalação do Aplicativo Survey 123 (Google Drive ativo).
- **Censo Poprua** (`https://censorua-pcrj.hub.arcgis.com`) — link externo ativo.

#### 3. Cadastro Único (`/cad`)
- **Painéis de Monitoramento** (SIURB Experience Builder — Monitoramento 2025 / RH) — ativo.
- **Edição de dados CTR** (SIURB Dashboard) — ativo.
- **Formulários** (`/cad/forms`): Profissionais, Cadastro Único, Ações e Entrevistas em Domicílio (todos ativos no ArcGIS Survey123).
- **Download Base de dados** (SIURB WebAppViewer) — ativo.

#### 4. Vigilância Socioassistencial (`/vigilancia`)
- **1ª Edição Boletim Técnico** (Google Drive) — ativo.
- **2ª Edição Boletim Técnico** (Google Drive) — ativo.

---

## Sistema de Design, Temas e Contraste WCAG

Os estilos globais em `app/globals.css` eliminam sobrescritas com `!important` e utilizam variáveis CSS em **canais RGB separados por espaço** (ex.: `--primary: 19 51 95`), mapeados em `tailwind.config.ts` com `"rgb(var(--token) / <alpha-value>)"`. Isso permite compor opacidade nativamente com utilitários Tailwind (`bg-primary/40`, `border-primary/50`) nos 4 modos visuais.

### Paleta e Contraste Aferido (WCAG 2.1)

| Token | Claro (`:root`) | Escuro (`.dark`) | Alto Contraste Claro (`.hc`) | Alto Contraste Escuro (`.dark.hc`) |
| :--- | :--- | :--- | :--- | :--- |
| `--background` | `245 247 250` (`#F5F7FA`) | `11 22 38` (`#0B1626`) | `255 255 255` (`#FFFFFF`) | `0 0 0` (`#000000`) |
| `--foreground` | `15 28 46` (`#0F1C2E`) | `241 245 249` (`#F1F5F9`) | `0 0 0` (`#000000`) | `255 255 255` (`#FFFFFF`) |
| `--card` / `--surface` | `255 255 255` (`#FFFFFF`) | `17 34 64` (`#112240`) | `255 255 255` (`#FFFFFF`) | `0 0 0` (`#000000`) |
| `--muted` / `--surface-alt` | `238 242 247` (`#EEF2F7`) | `23 48 79` (`#17304F`) | `242 242 242` / `255 255 255` | `26 26 26` / `0 0 0` |
| `--muted-foreground` | `71 85 105` (`#475569`) | `182 194 211` (`#B6C2D3`) | `26 26 26` (`#1A1A1A`) | `229 229 229` (`#E5E5E5`) |
| `--primary` | `19 51 95` (`#13335F`) | `125 211 252` (`#7DD3FC`) | `0 43 102` (`#002B66`) | `255 212 0` (`#FFD400`) |
| `--primary-foreground` | `255 255 255` (`#FFFFFF`) | `11 22 38` (`#0B1626`) | `255 255 255` (`#FFFFFF`) | `0 0 0` (`#000000`) |
| `--accent` | `230 246 253` (`#E6F6FD`) | `23 48 79` (`#17304F`) | `255 255 255` (`#FFFFFF`) | `0 0 0` (`#000000`) |
| `--accent-foreground` | `0 107 153` (`#006B99`) | `125 211 252` (`#7DD3FC`) | `0 43 102` (`#002B66`) | `255 212 0` (`#FFD400`) |
| `--brand` (decorativo) | `0 194 247` (`#00C2F7`) | `0 194 247` (`#00C2F7`) | `0 74 117` (`#004A75`) | `255 212 0` (`#FFD400`) |
| `--border` | `213 220 230` (`#D5DCE6`) | `42 66 104` (`#2A4268`) | `0 0 0` (`#000000`) | `255 255 255` (`#FFFFFF`) |
| `--ring` | `0 107 153` (`#006B99`) | `125 211 252` (`#7DD3FC`) | `0 0 0` (`#000000`) | `255 212 0` (`#FFD400`) |

#### Taxas de Contraste Verificadas

- **Claro (`:root`)**: texto principal `15.96:1` (fundo) / `17.13:1` (cards); texto secundário `7.06:1`–`7.58:1` (AAA); texto sobre primário `12.60:1`; links/acentos `5.32:1`–`5.89:1` (AA+).
- **Escuro (`.dark`)**: texto principal `16.57:1` (fundo) / `14.45:1` (cards); texto secundário `8.78:1`–`10.07:1`; texto sobre primário `10.89:1`; links/acentos `8.01:1`–`9.49:1`.
- **Alto Contraste Claro (`.hc`)**: texto principal `21.00:1`; secundário `17.40:1`; primário e acentos `13.66:1`; bordas espessas (`hc:border-2`) e links sublinhados em `.prose-links`.
- **Alto Contraste Escuro (`.dark.hc`)**: texto principal `21.00:1`; secundário `16.67:1`; primário e acentos em amarelo de alta visibilidade sobre preto (`14.67:1`).

---

## Motor de Acessibilidade (a11y) e UX

1. **Menu de Acessibilidade e Persistência (`PreferencesProvider`)**
   - Disponível no cabeçalho via `AccessibilityMenu` (`components/layout/accessibility-menu.tsx`).
   - Persistência em `localStorage["smas-prefs"]` (`{ theme, highContrast, fontStep }`).
   - Script inline no `<head>` de `app/layout.tsx` aplica as classes (`dark`, `hc`) e `--font-scale` antes da primeira pintura (evita *flash* de tema/fonte ao carregar).
   - Detecta automaticamente `prefers-contrast: more` caso não haja preferência salva.

2. **Escala Tipográfica Dinâmica**
   - Variável `--font-scale` aplicada ao `<html>` com `FONT_STEPS = [100, 106.25, 112.5, 125, 137.5, 150]`.
   - Padrão inicial em `106.25%` (`17px` base, com `line-height: 1.6`), ampliando conforto de leitura mesmo sem ajustes manuais.
   - Botões `A−` e `A+` com feedback em região `aria-live="polite"`.

3. **Guia Lateral Responsiva (`SidebarNav` + `AppShell`)**
   - **Desktop (`lg+`)**: barra lateral fixa (`sticky top-16 h-[calc(100dvh-4rem)]`) com opção de recolher (`w-72` ↔ `w-[4.5rem]`, estado salvo em `localStorage["smas-sidebar-collapsed"]`).
   - **Mobile (`< lg`)**: gaveta lateral via Radix `Sheet` (`side="left"`), com *focus trap*, fechamento por `Esc`/overlay e fechamento automático ao navegar.
   - **Estado ativo e semântica**: barra lateral indicadora de 3px + `aria-current="page"`; seções abrem automaticamente conforme a rota atual; links externos sinalizam `(abre em nova aba)` para leitores de tela.

4. **Navegação por Teclado, Foco e Semântica**
   - *Skip link* (`Pular para o conteúdo`) apontando para `<main id="conteudo" tabIndex={-1}>`.
   - Anel de foco global de alta visibilidade (`:focus-visible { outline: 3px solid rgb(var(--ring)); outline-offset: 2px; }`).
   - Alvos interativos com altura mínima de `44px` (`min-h-11`).
   - `SegmentedControl` implementa `role="radiogroup"` / `role="radio"` com navegação por `ArrowLeft`, `ArrowRight`, `ArrowUp`, `ArrowDown`, `Home` e `End`.
   - `ActionGroupCard` exibe ações diretamente dentro do card, substituindo antigos overlays ocultos por *hover* inacessíveis ao teclado/mobile.
   - Links indisponíveis não usam `div` clicável nem `window.open("")`: são renderizados como blocos desabilitados (`aria-disabled="true"`) com badge **`Em breve`**.
   - Respeito global a `@media (prefers-reduced-motion: reduce)`.

---

## Guia de Desenvolvimento Local e Build

### Pré-requisitos

- **Node.js** `20.x` ou `22.x` (o CI utiliza Node `20`)
- **Yarn** `1.22+` (lockfile principal do projeto: `yarn.lock`)

### Comandos Principais

```bash
# 1. Instalar dependências
yarn install
# (Em ambientes com restrição de rede e cache populado:)
yarn install --prefer-offline

# 2. Iniciar servidor de desenvolvimento (http://localhost:3000)
yarn dev

# 3. Verificar tipagem TypeScript sem emitir arquivos
npx tsc --noEmit

# 4. Gerar build de produção
yarn build
```

### Login com Google e SQLite

Configure as variáveis locais a partir de `.env.example`:

```env
GOOGLE_CLIENT_ID=seu-client-id.apps.googleusercontent.com
NEXT_PUBLIC_GOOGLE_CLIENT_ID=seu-client-id.apps.googleusercontent.com
SMAS_BOOTSTRAP_ADMIN=email@prefeitura.rio
SMAS_SQLITE_PATH=./data/smas.sqlite
SMAS_CONFIG_EMAILS=gdados.smas@prefeitura.rio
```

O `GOOGLE_CLIENT_ID` valida o token no backend; o mesmo valor é usado pelo botão Google no navegador. Apenas contas `@prefeitura.rio` são aceitas. O banco SQLite é criado automaticamente em `data/smas.sqlite`.

> **Importante:** O comando `yarn build` e o servidor `yarn dev` compartilham a pasta `.next/`. Caso o `yarn dev` esteja em execução, encerre-o antes de rodar `yarn build` para evitar conflitos de cache de tipos em `.next/types`.

### Scripts Disponíveis (`package.json`)

| Script | Comando | Descrição |
| :--- | :--- | :--- |
| `dev` | `next dev` | Servidor de desenvolvimento com Fast Refresh |
| `build` | `next build` | Build de produção e geração estática na pasta `out/` |
| `start` | `next start` | Servidor Next.js (não utilizado no hosting estático, que serve `out/`) |
| `lint` | `next lint` | Verificação de lint do Next.js |

---

## Como Adicionar ou Atualizar Rotas e Links

### 1. Habilitar um link marcado como "Em breve"

Nos arquivos de conteúdo em `components/pages/` (por exemplo, `emergencia-page.tsx`, `abordagem-social-page.tsx` ou `gestao-vagas-page.tsx`), localize a URL vazia `""` marcada com `// TODO: link real pendente` e preencha com a URL oficial. Os componentes `LinkCard`, `ActionGroupCard`, `SidebarNav` e `HomePage` passam a renderizar automaticamente um link externo ativo e removem o selo **`Em breve`**.

### 2. Adicionar um item a uma área existente

1. Edite `NAV_SECTIONS` em `lib/navigation.ts`, adicionando o objeto `NavLink` no array `items` da seção desejada (`psb`, `pse`, `cad` ou `vigilancia`).
2. O novo item aparecerá automaticamente na **Sidebar**, na **Home** e na **página de índice da seção**.
3. Se for uma **rota interna** (ex.: `/psb/novo-servico`):
   - Crie o componente de conteúdo em `components/pages/`.
   - Crie a rota `app/psb/novo-servico/page.tsx` exportando `metadata` e usando `getBreadcrumbs("/psb/novo-servico")` no `PageHeader`.

---

## Deploy e CI/CD (Firebase Hosting & GitHub Actions)

O projeto é publicado no **Firebase Hosting** por meio do workflow `.github/workflows/firebase-deploy.yml`:

- **Gatilho:** `push` direto na branch `main`.
- **Etapas do pipeline (`ubuntu-latest`):**
  1. Checkout do repositório (`actions/checkout@v4`).
  2. Setup do Node.js `20` (`actions/setup-node@v4`).
  3. Instalação das dependências (`yarn install --frozen-lockfile`).
  4. Build e exportação estática (`npm run build` -> gera `out/`).
  5. Deploy no Firebase Hosting (`FirebaseExtended/action-hosting-deploy@v0`) para o projeto `rj-smas-6f32a`, target `rj-smas`, canal `live`.

> **Atenção:** Qualquer `push` ou *merge* na branch `main` dispara o deploy em produção. Desenvolva e valide alterações em branches de *feature* e utilize Pull Requests para revisão antes de integrar à `main`.

---

## Contatos Institucionais

**Prefeitura da Cidade do Rio de Janeiro — Secretaria Municipal de Assistência Social (SMAS-Rio)**

- **E-mail:** `gdados.smas@prefeitura.rio`
- **Telefone:** `(21) 2976-1221`
- **Endereço:** Rua Afonso Cavalcanti, 455 | Sala 548 | CASS - Cidade Nova — Rio de Janeiro/RJ
