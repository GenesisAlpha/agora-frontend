# AGORA Platform — Multi-Brand Frontend (Agora.Charity & Ajudar.Charity)

Aplicação web multi-brand em **Next.js 15 + React 19 + TypeScript + Tailwind CSS + PWA** para o ecossistema **AtlasCore**.

## Marcas Suportadas (Mesma Base de Código)
- **Agora.Charity** (`agora.charity`): obsidiana, navy e âmbar — comunidades, igrejas, associações, organizações, crowdfunding e iniciativas permanentes.
- **Ajudar.Charity** (`ajudar.charity`): verde petróleo, esmeralda e superfícies claras — solidariedade, famílias, saúde, emergências, proteção animal e causas sociais.

## Funcionalidades
- SEO público com SSR, Open Graph, partilha WhatsApp, `sitemap.xml` e `robots.txt` (excluindo estritamente campanhas privadas/não listadas).
- PWA instalável (`manifest.webmanifest` + `sw.js`) e suporte `prefers-reduced-motion`.
- Fluxo integral de contribuição PagarPiX Sandbox (QR Code + Copia-e-Cola + confirmação exclusiva por webhook assinado HMAC-SHA256).
- Criação assistida AI-Native com geração de card social, story vertical e resumo WhatsApp.
- 4 Dashboards dedicados: Contribuinte, Promotor, Organizações (isolado) e AGORA Admin.

## Build Local
```bash
npm install
npm run build
```
