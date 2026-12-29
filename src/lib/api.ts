export const PUBLIC_API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.AGORA_API_URL ||
  'https://api.agora.charity'
).replace(/\/+$/, '');

export const SERVER_API_URL = (
  process.env.AGORA_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'https://api.agora.charity'
).replace(/\/+$/, '');

export interface CampaignSummary {
  id: string;
  slug: string;
  primary_brand: 'agora' | 'ajudar';
  published_brands: string[];
  brand_scope?: 'agora' | 'ajudar' | 'both';
  title: string;
  subtitle: string;
  category: string;
  visibility: 'public' | 'unlisted' | 'private';
  campaign_type: 'temporary' | 'permanent';
  duration_type?: 'temporary' | 'permanent';
  status: string;
  moderation_status?: string;
  beneficiary_name: string;
  promoter_name?: string | null;
  location: string;
  currency: string;
  goal_amount_minor: number | null;
  confirmed_amount_minor: number;
  display_raised_minor?: number | null;
  display_supporters_count?: number | null;
  confirmed_count: number;
  cover_image_url?: string | null;
  gallery_images?: ({ src?: string; url?: string; alt?: string } | string)[] | null;
  gallery_urls?: ({ src?: string; url?: string; alt?: string } | string)[] | null;
  ends_at?: string | null;
  is_featured: boolean;
  is_demo: boolean;
  is_illustrative?: boolean;
  presentation_only?: boolean;
  content_origin?: string | null;
  organization_id: string;
  organization_slug: string;
  organization_name: string;
  organization_type: string;
  organization_verified_status: string;
}

export function isIllustrativeCampaign(campaign: any): boolean {
  return Boolean(campaign?.is_demo || campaign?.is_illustrative || campaign?.presentation_only);
}

/** Strict operational confirmed amount: illustrative/presentation campaigns NEVER count as real confirmed funds. */
export function getOperationalConfirmedMinor(campaign: any): number {
  if (isIllustrativeCampaign(campaign)) return 0;
  if (campaign?.real_confirmed_amount_minor !== undefined && campaign?.real_confirmed_amount_minor !== null) {
    return Number(campaign.real_confirmed_amount_minor);
  }
  return Number(campaign?.confirmed_amount_minor || 0);
}

/** Visual progress amount for campaign cards/pages: uses illustrative_amount_minor / display_raised_minor strictly for presentation showcase. */
export function getCampaignDisplayAmountMinor(campaign: any): number {
  if (isIllustrativeCampaign(campaign)) {
    const illustrative = Number(campaign?.illustrative_amount_minor ?? campaign?.display_raised_minor ?? 0);
    if (illustrative > 0) return illustrative;
    return Number(campaign?.confirmed_amount_minor ?? 0);
  }
  return getOperationalConfirmedMinor(campaign);
}

export function getCampaignDisplaySupportersCount(campaign: any): number {
  if (isIllustrativeCampaign(campaign)) {
    const display = Number(campaign?.display_supporters_count ?? 0);
    if (display > 0) return display;
    return Number(campaign?.confirmed_count ?? 0);
  }
  return Number(campaign?.confirmed_count ?? 0);
}

export function resolveMediaUrl(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = String(url).trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/api/v1/media/')) {
    return `${PUBLIC_API_URL}${trimmed}`;
  }
  return trimmed;
}

export function getCampaignDurationType(campaign: any): 'temporary' | 'permanent' {
  const raw = campaign?.duration_type || campaign?.campaign_type;
  return raw === 'permanent' ? 'permanent' : 'temporary';
}

export function normalizeGalleryImages(
  campaign: any
): { src: string; alt: string }[] {
  const candidates = [
    ...(Array.isArray(campaign?.gallery) ? campaign.gallery : []),
    ...(Array.isArray(campaign?.gallery_urls) ? campaign.gallery_urls : []),
    ...(Array.isArray(campaign?.gallery_images) ? campaign.gallery_images : []),
  ];
  const seen = new Set<string>();
  const out: { src: string; alt: string }[] = [];
  for (const item of candidates) {
    const rawSrc = typeof item === 'string' ? item.trim() : String(item?.src || item?.url || '').trim();
    const src = resolveMediaUrl(rawSrc);
    if (!src || seen.has(src)) continue;
    seen.add(src);
    const alt = typeof item === 'string' ? (campaign?.title || '') : String(item?.alt || campaign?.title || '');
    out.push({ src, alt });
  }
  return out;
}

export async function apiFetchServer<T = any>(
  path: string,
  options?: { brand?: string; cache?: RequestCache }
): Promise<T | null> {
  try {
    const res = await fetch(`${SERVER_API_URL}${path}`, {
      headers: {
        ...(options?.brand ? { 'x-agora-brand': options.brand } : {}),
      },
      cache: options?.cache || 'no-store',
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem('agora_auth_token');
}

export function setStoredToken(token: string | null): void {
  if (typeof window === 'undefined') return;
  if (token) window.localStorage.setItem('agora_auth_token', token);
  else window.localStorage.removeItem('agora_auth_token');
}

export async function apiFetchClient<T = any>(
  path: string,
  init: RequestInit = {},
  brand?: string
): Promise<{ ok: boolean; status: number; data: T }> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'content-type': 'application/json',
    ...(brand ? { 'x-agora-brand': brand } : {}),
    ...(token ? { authorization: `Bearer ${token}` } : {}),
    ...((init.headers as Record<string, string>) || {}),
  };

  const res = await fetch(`${PUBLIC_API_URL}${path}`, {
    ...init,
    headers,
    credentials: 'include',
  });
  const data = (await res.json().catch(() => ({}))) as T;
  return { ok: res.ok, status: res.status, data };
}
