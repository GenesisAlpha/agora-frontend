# AGORA-CREATIVE-002 — Origem e licenças dos recursos

## Hero v3 (AGORA-CREATIVE-003)

| Recurso | Ficheiro | Origem | Licença |
|---|---|---|---|
| Render "Coração de Fitas Metálicas Abraçadas" — desktop | `public/brand/agora-hero-coracao.webp` (1600×1200, 95 KB) | **Fornecido pela Direção do projeto** (upload direto, PNG 1448×1086 convertido para WebP q84) | Uso irrestrito na plataforma AGORA (ativo pertencente ao projeto) |
| Render "Coração" — recorte mobile | `public/brand/agora-hero-coracao-mobile.webp` (420×1086, 48 KB) | Recorte portrait do mesmo ativo, centrado na escultura | Idem |
| Animação Particle Rays v3 | `src/components/bits/ParticleRays.tsx` | Código fornecido pela Direção (inspirado no hero Raycast Agents — https://www.raycast.com/agents), transcrito para React 19 + TypeScript | Uso próprio do projeto; atribuição mantida no cabeçalho do ficheiro |

- O logo oficial (`agora-emblem.png`, `agora-logo-horizontal.png`) e os masters **não foram alterados** — o coração substitui apenas o palco visual do Hero, a pedido expresso da Direção.

## Imagens demonstrativas (45 ficheiros WebP)

| Conjunto | Pasta | Qtd | Origem | Licença |
|---|---|---|---|---|
| Capas de campanha | `public/demo/campaigns/demo-*.webp` | 18 | Geradas por IA (z-ai image generation, GLM) para esta missão — direção fotográfica documental brasileira definida em `scripts/demo_images_manifest.tsv` | Produzidas para o projeto AGORA; sem direitos de terceiros; retratos não correspondem a pessoas reais |
| Galerias (planos detalhe) | `public/demo/campaigns/g-*.webp` | 18 | Geradas por IA (z-ai) — manifesto `scripts/demo_gallery_manifest.tsv` | Idem |
| Tiles de categoria | `public/demo/cats/cat-*.webp` | 9 | Geradas por IA (z-ai) — manifesto `scripts/demo_images_manifest.tsv` | Idem |

- Nenhum hotlink externo: todos os servidores são locais ao projeto (optimizados para WebP q82, 44–153 KB por imagem; total ≈ 5 MB).
- Nenhuma fotografia de banco de imagens de terceiros foi utilizada; nenhum rosto corresponde a uma pessoa real.
- **Otimização:** PNG 1344×768 / 1152×864 → WebP (Pillow, `method=6`); `loading="lazy"` + `decoding="async"` em todas as capas/galerias, `fetchPriority="high"` apenas na capa da página de campanha. `images.unoptimized: true` mantido (as imagens já são servidas otimizadas).

## Marca

- `public/brand/masters/*` — masters aprovados pela Direção, **intocados** (checksums preservados pelo git).
- Derivados (`agora-emblem.png`, `agora-logo-horizontal.png`, `agora-hero-emblem.webp`, favicon/ícones PWA) **não foram alterados**; apenas a sua integração (palco de luz do hero, dimensão, sombras e iluminação) mudou.

## Tipografia

- Space Grotesk, Inter, JetBrains Mono — Google Fonts via `next/font` (self-hosted pelo Next.js). Licenças: SIL OFL (Space Grotesk, Inter) e SIL OFL (JetBrains Mono).

## Ícones

- `lucide-react` — ISC (dependência pré-existente do projeto).

## Código de referência consultado

- React Bits (MIT), Solid Bits (MIT), Vue Bits (MIT): consultados nos respetivos sites para análise de comportamento das demonstrações; **nenhum código copiado** — todas as implementações são nativas React 19 + TypeScript (ver `COMPONENTS.md`).
