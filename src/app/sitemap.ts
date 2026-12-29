import type { MetadataRoute } from 'next';
import { headers } from 'next/headers';
import { apiFetchServer } from '@/lib/api';
import { BRAND_CONFIG, resolveBrandSlug } from '@/lib/brand';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const hdrs = await headers();
  const host = hdrs.get('x-forwarded-host') || hdrs.get('host');
  const brandSlug = resolveBrandSlug(host);
  const baseUrl = `https://${BRAND_CONFIG[brandSlug].domain}`;

  const data = await apiFetchServer<{
    campaigns: { slug: string; updated_at: string }[];
    organizations: { slug: string; updated_at: string }[];
    communities: { slug: string; updated_at: string }[];
  }>(`/api/v1/sitemap-data?brand=${brandSlug}`, { brand: brandSlug });

  const entries: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: new Date() },
    { url: `${baseUrl}/explorar`, lastModified: new Date() },
    { url: `${baseUrl}/organizacoes`, lastModified: new Date() },
    { url: `${baseUrl}/comunidades`, lastModified: new Date() },
  ];

  for (const c of data?.campaigns || []) {
    entries.push({ url: `${baseUrl}/campanhas/${c.slug}`, lastModified: new Date(c.updated_at) });
    if (c.slug === 'micaela' && brandSlug === 'ajudar') {
      entries.push({ url: `${baseUrl}/micaela`, lastModified: new Date(c.updated_at) });
    }
  }
  for (const o of data?.organizations || []) {
    entries.push({ url: `${baseUrl}/organizacoes/${o.slug}`, lastModified: new Date(o.updated_at) });
  }
  for (const cm of data?.communities || []) {
    entries.push({ url: `${baseUrl}/comunidades/${cm.slug}`, lastModified: new Date(cm.updated_at) });
  }

  return entries;
}
