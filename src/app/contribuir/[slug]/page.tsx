import { notFound } from 'next/navigation';
import { AppShell } from '@/components/AppShell';
import { CheckoutFlowClient } from '@/components/CheckoutFlowClient';
import { apiFetchServer } from '@/lib/api';
import { getRequestBrand } from '@/lib/server-brand';

export const dynamic = 'force-dynamic';

export default async function ContribuirPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const token = typeof sp.token === 'string' ? sp.token : '';
  const { brandSlug, isPreviewHost } = await getRequestBrand(searchParams);

  const data = await apiFetchServer<{ campaign: any }>(
    `/api/v1/campaigns/${slug}${token ? `?token=${encodeURIComponent(token)}` : ''}`,
    { brand: brandSlug }
  );

  if (!data?.campaign) notFound();

  return (
    <AppShell brandSlug={brandSlug} isPreviewHost={isPreviewHost}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <CheckoutFlowClient
          campaign={data.campaign}
          brandSlug={brandSlug}
          isPreviewHost={isPreviewHost}
          privateToken={token || undefined}
        />
      </div>
    </AppShell>
  );
}
