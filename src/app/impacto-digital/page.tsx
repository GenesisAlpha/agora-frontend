import { AppShell } from '@/components/AppShell';
import { DigitalImpactClient } from '@/components/DigitalImpactClient';
import { apiFetchServer } from '@/lib/api';
import { getRequestBrand } from '@/lib/server-brand';

export const dynamic = 'force-dynamic';

export default async function ImpactoDigitalPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { brandSlug, isPreviewHost } = await getRequestBrand(searchParams);
  const data = await apiFetchServer<{ items: any[] }>(`/api/v1/digital-products?brand=${brandSlug}`, {
    brand: brandSlug,
  });

  return (
    <AppShell brandSlug={brandSlug} isPreviewHost={isPreviewHost}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <DigitalImpactClient
          initialProducts={data?.items || []}
          brandSlug={brandSlug}
          isPreviewHost={isPreviewHost}
        />
      </div>
    </AppShell>
  );
}
