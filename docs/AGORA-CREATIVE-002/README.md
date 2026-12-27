# AGORA-CREATIVE-002 — Premium Frontend Enhancement & Creative Engineering

**Branch:** `feat/agora-creative-002` · **Base:** `main` @ `a72cabe` · **Estado:** concluída e validada localmente (build + lint + typecheck + browser real desktop/mobile).

## 1. Resumo

Elevação visual completa do frontend AGORA mantendo todo o backend, Atlas ID, PagarPiX, permissões e gates financeiros intactos. Implementação direta no código, com hero cinematográfico, componentes interativos de fidelidade equiparada às referências (React Bits / Solid Bits / Vue Bits), 18 campanhas demonstrativas fotográficas e coerência desktop + mobile.

## 2. Alterações principais

### 2.1 Hero cinematográfico (`src/components/home/CinematicHero.tsx`)
- ParticleRays WebGL genuíno por trás da composição (milhares de partículas aditivas azuis + ouro champagne, parallax de ponteiro).
- Símbolo metálico oficial (master transparente `agora-emblem.png`) em palco de luz: orbes de brilho em camadas, anel cônico rotativo, sombras coloridas, parallax suave ao rato.
- Tipografia editorial escalonada com acento metálico dourado ("começam em comunidade."), coreografia de entrada (`.agora-reveal`) e strip institucional compacta (PagarPiX · AtlasCore · Atlas ID).
- Barra de métricas ao vivo (dados reais do backend sandbox — montantes simulados nunca misturados com o ledger).
- VLM rating do fold: **9/10** (antes: 5/10 na versão anterior).

### 2.2 Componentes bits v2 (`src/components/bits/`)
| Componente | Upgrade |
|---|---|
| `ParticleRays.tsx` | Reescrito em **WebGL nativo sem dependências** (700–2 400 partículas, cone volumétrico, lerp de ponteiro, pausa off-screen/aba oculta, frame estático em `prefers-reduced-motion`, fallback CSS) |
| `GridMotion.tsx` | Marquee contínuo multi-linha (rAF, direções alternadas), escala/lift por proximidade do cursor, cards fotográficos, máscara de bordas |
| `DomeGallery.tsx` | Domo 3D verdadeiro: arrasto com inércia, autorrotação, clique-para-frente, teclado, contador `nn/nn`, Lista Acessível |
| `PixelCard.tsx` | Grelha sistemática com revelação gaussiana junto ao cursor + ondas de entrada |
| `BorderGlow.tsx` | Ponteiro seguido com lerp em rAF (zero re-renders), respiração em repouso, halo duplo ouro/titânio |
| `Counter.tsx` | Mantido: `ends_at` real fixa (o prazo nunca reinicia ao recarregar) |

### 2.3 Homepage (`src/app/page.tsx`)
- Bento fotográfico de 9 categorias (`CategoryBento.tsx`) com borda elétrica côncica que segue o cursor (`--agora-electric-angle`).
- Destaques com **spotlight editorial** (card largo) + cards premium fotográficos (`CampaignCard.tsx` reescrito).
- Galeria de descoberta: Grid Motion (com imagens) + Dome Gallery imersivo (cada item navega à campanha).
- Secção por segmentos (igrejas, associações, comunidades privadas, famílias, organizadores, instituições) + organizações reais do backend.
- "Como funciona" em 4 passos (Criar → Mobilizar → Receber contribuições → Acompanhar) e Transparência sem promessas não implementadas.
- Header: pesquisa de campanhas (xl+), CTA "Criar campanha" com BorderGlow, menu mobile reorganizado; Footer institucional mantido.

### 2.4 Página de campanha (`src/app/app/page.tsx`)
> **Nota:** caminho correto é `src/app/campanhas/[slug]/page.tsx`.
- Banda cinematográfica de capa + bloco de título editorial com chips de categoria/permanência/demonstrativa.
- Galeria imersiva (`CampaignGallery.tsx`) com cross-fade, miniaturas e teclado.
- Marcos em timeline vertical, atualizações, transparência (sem listar contribuições fictícias).
- Sidebar sticky de contribuição (progresso animado, contador de dias real, valores rápidos, BorderGlow, partilha WhatsApp/X/Facebook/Telegram/native + copiar).
- **Barra inferior de contribuição no mobile** (`MobileContributeBar.tsx`) com safe-area PWA, sem ocultar conteúdo.

### 2.5 Campanhas demonstrativas (18)
- `src/lib/demo-campaigns-data.ts` + `demo-campaigns.ts`: 18 campanhas completas em PT-BR (narrativa, marcos, atualizações, promotor fictício, localização, metas simuladas, progresso, `ends_at` real fixa), 6 grupos temáticos (3 novos slugs de categoria: `familias`, `protecao-animal`, `desporto-ambiente`).
- Imagens: **45 WebP locais** (18 capas + 18 galerias + 9 categorias), geradas por IA com direção documental brasileira, sem hotlinks.
- Isolamento: `is_demo=true`, slug `demo-*`, listadas apenas na marca AGORA; `/contribuir/demo-*` renderiza **aviso institucional sem iniciar checkout**; montantes simulados somados **nunca** entram nas métricas do hero (que usam exclusivamente dados do backend sandbox); favoritar em demo bloqueado com mensagem clara.
- Sitemap inclui as 18 páginas (indexáveis, conteúdo publicalmente identificado como demonstração).

### 2.6 Login / Dashboards
- `/entrar`: painel duplo cinematográfico (ParticleRays + emblema + chips Atlas) com fluxo Atlas ID e contas demo intactos; estados de erro/sucesso/carregamento refinados.
- `DashboardShell.tsx`: sidebar com indicador dourado ativo, secção "Plataforma", chip sandbox; bottom-nav PWA com safe-area.
- 4 dashboards com `DashboardSkeleton` (shimmer) em carregamento; nenhuma funcionalidade fictícia adicionada.

### 2.7 Sistema e infraestrutura
- `globals.css`: coreografia de entrada, `agora-electric`, `agora-sheen`, `agora-media`, máscaras marquee, scrollbar, focus rings, tudo com fallback `prefers-reduced-motion`.
- ESLint configurado (`.eslintrc.json`, `eslint` + `eslint-config-next` como devDependencies — sem dependências de runtime novas; `any` legado como warning para evitar churn em código financeiro existente; `<img>` permitido porque as imagens já são WebP otimizados manualmente com `loading/fetchPriority` explícitos e `images.unoptimized: true`).

## 3. Validação executada

| Verificação | Resultado |
|---|---|
| `npm run build` (produção) | ✓ sem erros |
| `npx tsc --noEmit` | ✓ limpo |
| `npx next lint` (CI=true) | ✓ exit 0 (só warnings legados: `any` em clientes de API antigos + 1 hook dep) |
| Browser real (agent-browser/Chromium) desktop 1440×900 | ✓ 0 erros de consola, 0 imagens partidas |
| Overflow horizontal (home, explorar, campanha, contribuir, entrar — desktop + mobile 390) | ✓ 0 em todas as páginas |
| WebGL ParticleRays | ✓ canvas ativo (1440×908), sem erros |
| Contador de dias | ✓ usa `ends_at` real (25 dias para `demo-equipamentos-equipe-juvenil`), não reinicia |
| Barra mobile de contribuição | ✓ presente após scroll, safe-area aplicada |
| Campanha demonstrativa | ✓ badge + sidebar "Valor demonstrativo" + `/contribuir` bloqueado com aviso |
| Screenshots antes/depois | `docs/AGORA-CREATIVE-002/screenshots/{before,after}/` |
| VLM (análise visual) | hero 9/10; sem defeitos estruturais |

## 4. O que NÃO foi alterado

Backend AGORA, AtlasCore Engine, PostgreSQL, Atlas ID, integração PagarPiX, webhooks, reconciliação, permissões, isolamento de organizações, gates financeiros (`REAL_OPS_ENABLED=false` mantido), identidade AJUDAR (paleta/tema intactos e ainda mais protegidos: fixtures demo só existem na marca AGORA), masters visuais aprovados (apenas integração/posição/iluminação, sem redesenho).

## 5. Limitações e notas

- O repositório não tinha testes automatizados nem lint configurados; o lint foi configurado como parte da missão; não foram criados novos testes (nenhuma suite existia para estender).
- A preview Vercel é gerada automaticamente pelo Git integration do projeto `orbia7/agora-platform` ao fazer push da branch; a produção (`main`) deve ser integrada após a validação da preview pela Direção, conforme o método definido na missão.
- Imagens demonstrativas são geradas por IA: retratos de pessoas não correspondem a indivíduos reais e nenhum beneficiário real é apresentado — cada campanha indica explicitamente o caráter fictício.

## 6. Follow-up AGORA-CREATIVE-003 — Hero v3

A pedido da Direção, o Hero ganhou o palco fotográfico **"Coração de Fitas Metálicas Abraçadas"** (fundo full-bleed com color-grade Midnight, recorte dedicado ao mobile) e a animação **Particle Rays v3** estilo Raycast (WebGL2, ouro champagne, ripples de clique, poeira com hover sparkle), mantendo o logo oficial, a identidade AJUDAR e todos os gates. Detalhes completos, validação e screenshots: **[HERO-V3.md](./HERO-V3.md)** · licenças em [ASSETS.md](./ASSETS.md).
