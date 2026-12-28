import type { CampaignSummary } from './api';

export type CampaignSummaryWithEnds = CampaignSummary & {
  ends_at?: string | null;
  cover_image_url?: string | null;
};

/** Strip internal tags ([DEMO], [MOCK], [SANDBOX], [TEST], [QA]) from names/titles for display. */
export function sanitizeCampaignTitle(title: string): string {
  return (title || '').replace(/\s*\[\s*(DEMO|MOCK|SANDBOX|TEST|QA)\s*\]\s*/gi, ' ').replace(/\s{2,}/g, ' ').trim();
}

/** Fiction wording (fictícia/fictício) neutralized in display copy. */
const FICTION_WORDS = /\bfict[íi]c[íi][ao]s?\b/gi;

/** Display-only sanitizer for any backend-provided text: strips internal tags and fiction wording. */
export function sanitizeDisplayText(text?: string | null): string {
  if (!text) return '';
  return sanitizeCampaignTitle(text).replace(FICTION_WORDS, '').replace(/\s{2,}/g, ' ').trim();
}

/** Acceptance-test artifacts (slug/name prefixed with qa-/test- or e2e) hidden from public listings. */
export function isQaArtifact(item: { slug?: string | null; name?: string | null; title?: string | null }): boolean {
  const slug = (item.slug || '').toLowerCase();
  const name = (item.name || item.title || '').toLowerCase();
  return (
    /^(qa|test|teste)[-_]/.test(slug) ||
    /^(qa|test|teste)[-_]/.test(name) ||
    slug.includes('e2e-aceitacao') ||
    name.includes('e2e aceitação')
  );
}

/** Apply display sanitization across a list of items; drops automated test artifacts. */
export function sanitizeCampaignList<
  T extends { title?: string; organization_name?: string; name?: string; description?: string; slug?: string }
>(items: T[]): T[] {
  return items
    .filter((i) => !isQaArtifact(i))
    .map((i) => ({
      ...i,
      ...(i.title ? { title: sanitizeCampaignTitle(i.title) } : {}),
      ...(i.organization_name ? { organization_name: sanitizeCampaignTitle(i.organization_name) } : {}),
      ...(i.name ? { name: sanitizeCampaignTitle(i.name) } : {}),
      ...(i.description ? { description: sanitizeDisplayText(i.description) } : {}),
    }));
}

/** Photographic tiles for the AGORA category bento. */
export const AGORA_CATEGORY_IMAGE: Record<string, string> = {
  igrejas: '/demo/cats/cat-igrejas.webp',
  associacoes: '/demo/cats/cat-associacoes.webp',
  crowdfunding: '/demo/cats/cat-crowdfunding.webp',
  comunidades: '/demo/cats/cat-comunidades.webp',
  educacao: '/demo/cats/cat-educacao.webp',
  projetos: '/demo/cats/cat-projetos.webp',
  familias: '/demo/cats/cat-familias.webp',
  'protecao-animal': '/demo/cats/cat-protecao-animal.webp',
  'desporto-ambiente': '/demo/cats/cat-desporto-ambiente.webp',
};
