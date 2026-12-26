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

## 3. Componentes Interativos Nativos React 19 (`src/components/bits/`)

Todos os efeitos foram implementados de forma **100% nativa em React 19 + TypeScript**, sem adicionar runtimes SolidJS ou Vue e sem CDNs externos (preservando CSP, segurança e performance):

| Componente | Referência Original | Implementação Local | Acessibilidade & Performance |
|---|---|---|---|
| **Border Glow** | Solid Bits (`border-glow`) | `src/components/bits/BorderGlow.tsx` | Iluminação ouro champagne + titânio reativa ao ponteiro; zero bloqueio de cliques/teclado |
| **Counter** | Solid Bits (`counter`) | `src/components/bits/Counter.tsx` | `AnimatedCounter` (montantes, apoios, %) + `CampaignCountdown` (dias/horas/min/seg a partir da data real `ends_at`; oculto em campanhas permanentes) |
| **Particle Rays** | React Bits (`particle-rays?color=5487ff`) | `src/components/bits/ParticleRays.tsx` | Canvas leve com `#5487FF` + `#C99B42`, pausa fora do viewport (`IntersectionObserver`), fallback CSS e `prefers-reduced-motion` |
| **Pixel Card** | Vue Bits (`pixel-card`) | `src/components/bits/PixelCard.tsx` | Brilho metálico subtil em hover/focus preservando 100% da legibilidade de fotos, texto e CTAs |
| **Grid Motion** | Solid Bits (`grid-motion`) | `src/components/bits/GridMotion.tsx` | Galeria animada multi-linha com pausa fora do viewport e respeito a `prefers-reduced-motion` |
| **Dome Gallery** | Vue Bits (`dome-gallery`) | `src/components/bits/DomeGallery.tsx` | Descoberta imersiva 3D com suporte a toque, rato, teclado (`ArrowLeft`/`ArrowRight`) e botão de alternância para Lista Acessível |

## 4. Área Autenticada & PWA Mobile
- **Desktop (`lg+`):** `DashboardShell.tsx` com sidebar fixa moderna e superfícies operacionais leves (sem animações pesadas).
- **Mobile (`< lg`):** barra de navegação inferior PWA (`fixed bottom-0`) para acesso rápido a Contribuinte, Promotor, Organizações, Assistente IA e AGORA Admin.
