# AGORA CHARITY — Design System & Interactive Components

Documentação oficial dos tokens visuais, masters de marca e componentes interativos nativos React 19 implementados no frontend **AGORA Platform** (`Agora.Charity` & `Ajudar.Charity`).

## 1. Visual Masters & Brand Assets

Os logótipos metálicos oficiais fornecidos pela Direção estão preservados sem redesenho em `public/brand/`:

- **Masters oficiais preservados:**
  - `public/brand/masters/agora-horizontal-master.png`
  - `public/brand/masters/agora-emblem-master.jpg`
- **Derivados otimizados para produção web & PWA:**
  - `public/brand/agora-logo-horizontal.png` — lockup horizontal transparente, sem fundo cinematográfico, sem reflexo de chão e com margens otimizadas para o header.
  - `public/brand/agora-emblem.png` — símbolo metálico independente (titânio escovado + ouro champagne) para sidebar, login, loading e footer.
  - `public/brand/agora-hero-emblem.webp` — destaque hero otimizado integrado com `ParticleRays`.
  - `public/favicon.png`, `public/icon-192.png`, `public/icon-512.png` — ícones favicon e PWA instalável.

## 2. Design Tokens (`src/app/globals.css`)

| Token | Valor | Utilização |
|---|---|---|
| Midnight | `#050D1C` | Fundo principal Agora.Charity |
| Obsidian | `#0A0F1C` | Secções alternadas & footer institucional |
| Surface | `#111D30` | Cards, painéis e modais |
| Titanium | `#BFC5CB` | Bordas metálicas subtis e destaques secundários |
| Champagne Gold | `#C99B42` | Acentos de marca, CTAs e barras de progresso |
| Light Gold | `#F2D48A` | Brilho metálico, badges e hover de CTAs |
| Particle Blue | `#5487FF` | Raios subtis do hero (`ParticleRays`) e telemetria |
| Primary Text | `#F8FAFC` | Texto principal de elevado contraste |
| Secondary Text | `#94A3B8` | Metadados e legendas |

- **Tipografia:** `Space Grotesk` (display/headings), `Inter` (UI/body) e `JetBrains Mono` (`tabular-nums` para montantes e contadores).
- **Tema Claro Acessível:** alternador Dark/Light integrado no header (`data-theme="light"`), mantendo contraste AA/AAA.
- **Multi-Brand:** `Ajudar.Charity` (`[data-brand="ajudar"]`) preserva integralmente a paleta verde petróleo `#0F4C5C`, esmeralda `#10B981` e superfícies claras `#F7FAF9`.

## 3. Componentes Interativos Nativos React 19 (`src/components/bits/`) — v2 (AGORA-CREATIVE-002)

Todos os efeitos foram implementados de forma **100% nativa em React 19 + TypeScript**, sem adicionar runtimes SolidJS/Vue, sem CDNs externos e **sem novas dependências** (nem `ogl`/`three`): o WebGL é escrito à mão (preservando CSP, segurança e performance).

| Componente | Referência Original | Implementação Local v2 | Fidelidade & Performance |
|---|---|---|---|
| **Border Glow** | Solid Bits (`border-glow`) | `src/components/bits/BorderGlow.tsx` | Gradiente radial segue o ponteiro com lerp em rAF (zero re-renders), respira lentamente em repouso; halo duplo ouro champagne + titânio |
| **Counter** | Solid Bits (`counter`) | `src/components/bits/Counter.tsx` | `AnimatedCounter` (montantes, apoios, %) + `CampaignCountdown` a partir da `ends_at` real da campanha (nunca reinicia ao recarregar); oculto em campanhas permanentes |
| **Particle Rays** | React Bits (`particle-rays?color=5487ff`) | `src/components/bits/ParticleRays.tsx` | **WebGL nativo**: 700–2 400 partículas aditivas em cone volumétrico com rotação contínua, parallax de ponteiro, ~22% de partículas ouro champagne; pausa fora do viewport/aba oculta, frame único estático em `prefers-reduced-motion`, fallback CSS sem WebGL |
| **Pixel Card** | Vue Bits (`pixel-card`) | `src/components/bits/PixelCard.tsx` | Grelha sistemática de píxeis com revelação gaussiana junto ao ponteiro e ondas (ripples) na entrada; canvas ativo apenas em hover/foco |
| **Grid Motion** | Solid Bits / React Bits (`grid-motion`) | `src/components/bits/GridMotion.tsx` | Marquee contínuo multi-linha em direções alternadas (rAF), escala/lift por proximidade do cursor, cards fotográficos com máscara de bordas; pausa fora do viewport e em `prefers-reduced-motion` |
| **Dome Gallery** | Vue Bits (`dome-gallery`) | `src/components/bits/DomeGallery.tsx` | Domo 3D verdadeiro: rotação contínua com inércia de arrasto (rato/toque), autorrotação suave, clique-para-frente, setas de teclado, contagem `nn/nn` e Lista Acessível |

**Novas primitivas de interface (AGORA-CREATIVE-002):** `.agora-reveal` (coreografia de entrada), `.agora-electric` (borda côncica que segue o cursor), `.agora-sheen` (varredura metálica em CTAs), `.agora-media` (zoom editorial em imagens), `.agora-marquee-mask`, `.agora-focus`, `.agora-scroll` e `DashboardSkeleton`.

## 4. Campanhas Demonstrativas (fixtures locais)

- `src/lib/demo-campaigns-data.ts` + `src/lib/demo-campaigns.ts` — **18 campanhas fictícias** completas (narrativa, atualizações, marcos, galeria, `ends_at` real fixa) em 6 grupos: Comunidades, Igrejas, Famílias & Solidariedade, Proteção Animal, Educação & Cultura, Desporto & Ambiente.
- Identificadas por `is_demo=true` + slug `demo-*`; **nunca** escrevem no backend, no ledger ou na PagarPiX; `/contribuir/demo-*` renderiza aviso institucional sem iniciar checkout.
- Capas e galerias fotográficas otimizadas em `public/demo/campaigns/` (WebP) e tiles de categoria em `public/demo/cats/` (WebP). Imagens geradas por IA (z-ai) com direção fotográfica documental brasileira — sem hotlinks externos.

## 5. Área Autenticada & PWA Mobile
- **Desktop (`lg+`):** `DashboardShell.tsx` com sidebar fixa moderna e superfícies operacionais leves (sem animações pesadas).
- **Mobile (`< lg`):** barra de navegação inferior PWA (`fixed bottom-0`) para acesso rápido a Contribuinte, Promotor, Organizações, Assistente IA e AGORA Admin.
