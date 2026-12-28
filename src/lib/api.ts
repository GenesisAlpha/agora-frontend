export const PUBLIC_API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.AGORA_API_URL ||
  'https://agora-api.18-227-179-255.sslip.io'
).replace(/\/+$/, '');

export const SERVER_API_URL = (
  process.env.AGORA_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'https://agora-api.18-227-179-255.sslip.io'
).replace(/\/+$/, '');

export interface CampaignSummary {
  id: string;
  slug: string;
  primary_brand: 'agora' | 'ajudar';
  published_brands: string[];
  title: string;
  subtitle: string;
  category: string;
  visibility: 'public' | 'unlisted' | 'private';
  campaign_type: 'temporary' | 'permanent';
  status: string;
  beneficiary_name: string;
  location: string;
  currency: string;
  goal_amount_minor: number | null;
  confirmed_amount_minor: number;
  confirmed_count: number;
  cover_image_url?: string | null;
  gallery_images?: { src: string; alt?: string }[] | string[] | null;
  ends_at?: string | null;
  is_featured: boolean;
  is_demo: boolean;
  is_illustrative?: boolean;
  organization_id: string;
  organization_slug: string;
  organization_name: string;
  organization_type: string;
  organization_verified_status: string;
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
