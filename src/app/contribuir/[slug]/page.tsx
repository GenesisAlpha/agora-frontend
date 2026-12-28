import { notFound } from 'next/navigation';
import { AppShell } from '@/components/AppShell';
import { CheckoutFlowClient } from '@/components/CheckoutFlowClient';
import { apiFetchServer } from '@/lib/api';
import { getRequestBrand } from '@/lib/server-brand';
import { sanitizeCampaignTitle } from '@/lib/demo-campaigns';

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
  const initialAmount = typeof sp.amount === 'string' ? Number(sp.amount) : undefined;
  const { brandSlug, isPreviewHost } = await getRequestBrand(searchParams);

  const data = await apiFetchServer<{ campaign: any }>(
    `/api/v1/campaigns/${slug}${token ? `?token=${encodeURIComponent(token)}` : ''}`,
    { brand: brandSlug }
  );

  if (!data?.campaign) notFound();

  const campaign = {
    ...data.campaign,
    title: sanitizeCampaignTitle(data.campaign.title),
    organization_name: sanitizeCampaignTitle(data.campaign.organization_name),
  };

  return (
    <AppShell brandSlug={brandSlug} isPreviewHost={isPreviewHost}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <CheckoutFlowClient
          campaign={campaign}
          brandSlug={brandSlug}
          isPreviewHost={isPreviewHost}
          privateToken={token || undefined}
          initialAmountMinor={Number.isFinite(initialAmount) && (initialAmount || 0) >= 1000 ? initialAmount : undefined}
        />
      </div>
    </AppShell>
  );
}
