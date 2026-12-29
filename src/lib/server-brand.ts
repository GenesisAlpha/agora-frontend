import { headers } from 'next/headers';
import { BrandSlug, resolveBrandSlug } from './brand';

export async function getRequestBrand(searchParams?: Promise<Record<string, string | string[] | undefined>>): Promise<{
  brandSlug: BrandSlug;
  isPreviewHost: boolean;
}> {
  const hdrs = await headers();
  const host = (hdrs.get('x-forwarded-host') || hdrs.get('host') || '').split(':')[0].toLowerCase();
  const sp = searchParams ? await searchParams : {};
  const qBrand = typeof sp.brand === 'string' ? sp.brand : null;
  const isProductionBrandHost =
    host === 'agora.charity' ||
    host === 'www.agora.charity' ||
    host === 'ajudar.charity' ||
    host === 'www.ajudar.charity';

  const hostDefaultBrand = resolveBrandSlug(host, null);
  const brandSlug = resolveBrandSlug(host, qBrand);
  const isCrossBrandQuery = Boolean(qBrand && brandSlug !== hostDefaultBrand);

  return {
    brandSlug,
    isPreviewHost: !isProductionBrandHost || isCrossBrandQuery,
  };
}
