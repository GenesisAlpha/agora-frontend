# AGORA-CREATIVE-003 — Hero v3: Coração de Fitas Metálicas + Particle Rays estilo Raycast

**Branch:** `feat/agora-creative-003` · **Base:** `main` @ `baa3333` · **Estado:** concluída e validada localmente (build + tsc + lint + browser real desktop/mobile + VLM).

## 1. Pedido

No site Agora.Charity: manter o logo oficial, substituir o visual do Hero pela imagem **"Coração de Fitas Metálicas Abraçadas"** (fornecida pela Direção) e trocar a animação de fundo pela referência estilo Raycast Agents fornecida, adaptando cores e animação ao sistema Midnight/Gold.

## 2. O que mudou

### 2.1 Palco fotográfico do Hero (`src/components/home/CinematicHero.tsx`)
- O render 3D fotorealista **"Coração de Fitas Metálicas Abraçadas"** (fitas cromo-prateadas + verde-teal, esferas cromadas) passa a ser o **fundo full-bleed** do Hero AGORA, com color-grade em camadas Midnight (proteção da coluna de texto à esquerda, vinheta radial que integra as bordas do render ao navy da marca, fade inferior).
- **Recorte dedicado ao mobile** (`agora-hero-coracao-mobile.webp`, 420×1086 centrado no coração) para a escultura dominar o ecrã 390px — em `cover` responsivo o recorte total esmagava a silhueta.
- O **logo oficial não foi alterado**: permanece no header, login, dashboards e footer; apenas o palco do Hero mudou. Masters de marca intocados.
- Card "Transparência Verificável" mantido como vidro flutuante sobre a escultura; barra de métricas ao vivo mantida (backdrop mais opaco para legibilidade sobre a foto).
- **AJUDAR intacta:** mantém o seu palco próprio (coração tipográfico + raios esmeralda); a imagem AGORA não é carregada na marca AJUDAR.

### 2.2 `ParticleRays.tsx` v3 (`src/components/bits/ParticleRays.tsx`)
- Substitui a v2 pelo shader fornecido pela Direção (inspirado no hero [Raycast Agents](https://www.raycast.com/agents)), transcrito fielmente para React 19 + TypeScript, **zero dependências**.
- Duas passadas WebGL2: (1) feixes volumétricos atravessando uma abertura em movimento (slits com núcleo fino + ombro difuso, fringes, flutter), (2) poeira luminosa instanciada com hover sparkle, ripples de clique (refração + recoil), motion blur e grain.
- **Cores AGORA:** ouro champagne `#C99B42` (feixes) + ouro claro `#F2D48A` (poeira); núcleos quentes vão a branco e as franjas recebem o lift azulado natural do shader — sobre o render teal do coração o ouro cria o contraste cromático da marca.
- Origen sob o coração (`originX 0.62`), intensidade 1.1, intro com reveal coreografado (1.7s) + ripple de ignição.
- **Engenharia:** canvas `absolute inset-0` (contrato v2 preservado), pausa off-screen/aba oculta (IntersectionObserver + visibilitychange), frame estático único em `prefers-reduced-motion`, orçamento responsivo de partículas (escala por área até 42% em ecrãs pequenos), `powerPreference: 'low-power'`, recuperação de contexto (`webglcontextrestored` via re-init), fallback silencioso quando WebGL2 indisponível (o palco fotográfico + gradientes CSS permanecem).
- Página `/entrar`: painel cinematográfico atualizado para a mesma API (ouro AGORA / esmeralda AJUDAR).

## 3. Validação local

| Verificação | Resultado |
|---|---|
| `next build` / `tsc --noEmit` / `next lint` | ✓ / 0 erros / exit 0 |
| First Load JS da homepage | 135 kB (hero photo + shader v3) |
| Overflow horizontal (desktop 1600 / mobile 390) | 0 |
| Consola (desktop + mobile) | 0 erros |
| Imagens partidas | 0 |
| VLM — Hero desktop | **8/10** (coração visível, feixes dourados, texto legível) |
| VLM — Hero mobile 390px | **9/10** (contraste forte, escultura integrada, sem clipping no hero) |
| VLM — Login | **8.5/10** |
| AJUDAR (`?brand=ajudar`) | palco próprio preservado, coração AGORA ausente ✓ |

## 4. Observação preexistente (fora do âmbito)

O botão **"Entrar"** do header sofre clip de ~12px à direita em 390px — **comportamento idêntico na produção v2** (medido em `https://www.agora.charity/` antes desta alteração). Não é regressão desta entrega; o header partilhado (`AppShell`) pertence ao trabalho paralelo e não foi tocado.

## 5. Recursos

- `public/brand/agora-hero-coracao.webp` — 1600×1200, 95 KB (desktop).
- `public/brand/agora-hero-coracao-mobile.webp` — 420×1086, 48 KB (recorte portrait).
- Origem/licença: ver `ASSETS.md` § "Hero v3 (AGORA-CREATIVE-003)".
- Screenshots antes/depois: `screenshots/before/hero-v2-desktop.png` · `screenshots/after/hero-v3-{desktop,mobile}.png` · `screenshots/after/entrar-v3-desktop.png`.
