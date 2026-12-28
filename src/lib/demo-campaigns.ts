import type { CampaignSummary } from './api';
import { DEMO_CAMPAIGNS, type DemoCampaign } from './demo-campaigns-data';

export type { DemoCampaign, DemoUpdate, DemoMilestone, DemoGalleryImage } from './demo-campaigns-data';
export { DEMO_CAMPAIGNS } from './demo-campaigns-data';

/**
 * Summary type extended with ends_at — used by CampaignCard's real countdown.
 * Demo campaigns always carry a fixed ends_at (or null for permanent ones),
 * so the countdown never resets between page loads.
 */
export type CampaignSummaryWithEnds = CampaignSummary & {
  ends_at?: string | null;
  cover_image_url?: string | null;
};

export function getDemoCampaignBySlug(slug: string): DemoCampaign | undefined {
  return DEMO_CAMPAIGNS.find((c) => c.slug === slug);
}

export function isDemoCampaignSlug(slug: string): boolean {
  return DEMO_CAMPAIGNS.some((c) => c.slug === slug);
}


/** Strip internal QA tags ([DEMO], [MOCK], [SANDBOX], [TEST], [QA]) from names/titles for display. */
export function sanitizeCampaignTitle(title: string): string {
  return (title || '').replace(/\s*\[\s*(DEMO|MOCK|SANDBOX|TEST|QA)\s*\]\s*/gi, ' ').replace(/\s{2,}/g, ' ').trim();
}

/** Fiction wording (fictícia/fictício) neutralized in backend-provided copy, display-only. */
const FICTION_WORDS = /\bfict[íi]c[íi][ao]s?\b/gi;

/** Display-only sanitizer for any backend-provided text: strips QA tags and fiction wording. */
export function sanitizeDisplayText(text?: string | null): string {
  if (!text) return '';
  return sanitizeCampaignTitle(text).replace(FICTION_WORDS, '').replace(/\s{2,}/g, ' ').trim();
}

/** Backend acceptance-test artifacts (slug/name prefixed with qa-/test-) hidden from public listings. */
export function isQaArtifact(item: { slug?: string | null; name?: string | null; title?: string | null }): boolean {
  const slug = (item.slug || '').toLowerCase();
  const name = (item.name || item.title || '').toLowerCase();
  return /^(qa|test|teste)[-_]/.test(slug) || /^(qa|test|teste)[-_]/.test(name);
}

/** Apply display sanitization across a list of items; drops backend QA artifacts. */
export function sanitizeCampaignList<
  T extends { title?: string; organization_name?: string; name?: string; description?: string }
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

/** Demo campaign summaries compatible with backend CampaignSummary items. */
export function demoCampaignSummaries(): CampaignSummaryWithEnds[] {
  return DEMO_CAMPAIGNS.map((c) => ({
    ...c,
    cover_image_url: c.cover_image_url ?? null,
    ends_at: c.ends_at,
  }));
}

/**
 * Merge backend items with local demo fixtures for listing surfaces
 * (homepage, explorar). Demo campaigns are placed after backend featured
 * items so the platform keeps its real data first, while rich photographic
 * demo content still populates every visual section.
 */
export function mergeDemoCampaigns<T extends CampaignSummaryWithEnds>(backendItems: T[]): (T | CampaignSummaryWithEnds)[] {
  const backendSlugs = new Set(backendItems.map((i) => i.slug));
  const demos = demoCampaignSummaries().filter((d) => !backendSlugs.has(d.slug));
  const backendFeatured = backendItems.filter((i) => i.is_featured);
  const rest = backendItems.filter((i) => !i.is_featured);
  return [...backendFeatured, ...demos, ...rest];
}

/** Filter a merged list by category/q/type the same way the backend does. */
export function filterCampaignList<T extends CampaignSummaryWithEnds>(
  items: T[],
  opts: { q?: string; category?: string; type?: string }
): T[] {
  let out = items;
  if (opts.category) out = out.filter((c) => c.category === opts.category);
  if (opts.type) out = out.filter((c) => c.campaign_type === opts.type);
  if (opts.q) {
    const q = opts.q.trim().toLowerCase();
    out = out.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        (c.subtitle || '').toLowerCase().includes(q) ||
        c.organization_name.toLowerCase().includes(q) ||
        (c.location || '').toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
    );
  }
  return out;
}

/** Photographic tiles for the AGORA category bento (AGORA-CREATIVE-002). */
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
