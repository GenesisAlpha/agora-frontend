# AGORA-CREATIVE-002 — Inventário de componentes e licenças

Todos os componentes são **implementações nativas React 19 + TypeScript** (sem runtimes SolidJS/Vue, sem `ogl`/`three`, sem CDNs). As referências foram analisadas nos sites oficiais e as reimplementações preservam o comportamento interativo e a linguagem visual, adaptadas à paleta institucional AGORA.

| Componente local | Referência original | Licença da referência | Notas |
|---|---|---|---|
| `bits/ParticleRays.tsx` | React Bits — Particle Rays (`reactbits.dev/backgrounds/particle-rays`) | MIT (`DavidHDev/react-bits`) | Reimplementado em WebGL 1 cru (shaders próprios, partículas aditivas, cone volumétrico, parallax) |
| `bits/GridMotion.tsx` | React Bits / Solid Bits — Grid Motion | MIT | Marquee rAF multi-linha + escala por proximidade; referências: `reactbits.dev/backgrounds/grid-motion`, `solid-bits.dev/backgrounds/grid-motion` |
| `bits/DomeGallery.tsx` | Vue Bits / React Bits — Dome Gallery | MIT | Domo 3D CSS 3D ring com inércia/autorrotação/clique-para-frente; referências: `vue-bits.dev/components/dome-gallery`, `reactbits.dev/components/dome-gallery` |
| `bits/PixelCard.tsx` | Vue Bits / React Bits — Pixel Card | MIT | Revelação gaussiana + ripple; referência: `vue-bits.dev/components/pixel-card` |
| `bits/Counter.tsx` | Solid Bits / React Bits — Counter | MIT | `AnimatedCounter` + `CampaignCountdown` com data real `ends_at`; referência: `solid-bits.dev/components/counter` |
| `bits/BorderGlow.tsx` | Solid Bits — Border Glow (`solid-bits.dev/components/border-glow`) | MIT | Lerp rAF, zero re-renders por movimento |
| `home/CategoryBento.tsx` | Conceito Magic Bento / Spotlight Card (React Bits) | MIT | Bento fotográfico com borda elétrica côncica (CSS custom property) |
| `.agora-reveal` / `.agora-electric` / `.agora-sheen` / `.agora-media` (globals.css) | Conceitos Animated Content / Electric Border / Shiny Text (React Bits) | — | Primitivas CSS próprias com `prefers-reduced-motion` |
| `DashboardSkeleton` | Shadcn/ui `Skeleton` (conceito, MIT) | — | Shimmer com tokens AGORA |
| Ícones | `lucide-react` (ISC) | ISC | Já era dependência do projeto |

**Dependências adicionadas:** apenas devDependencies de lint (`eslint@9`, `eslint-config-next@15`). Zero dependências de runtime novas. Zero serviços pagos.

**Fontes tipográficas:** Space Grotesk, Inter, JetBrains Mono (Google Fonts via `next/font`, licenças SIL OFL / Apache — carregamento self-hosted pelo Next, mantendo CSP).

**Marca:** masters e derivados oficiais em `public/brand/` não foram alterados; apenas a integração (emblema transparente no palco de luz do hero, dimensão, sombras e iluminação).
