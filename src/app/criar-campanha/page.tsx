import { AppShell } from '@/components/AppShell';
import { AiCampaignCreatorClient } from '@/components/AiCampaignCreatorClient';
import { getRequestBrand } from '@/lib/server-brand';

export const dynamic = 'force-dynamic';

export default async function CriarCampanhaPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { brandSlug, isPreviewHost } = await getRequestBrand(searchParams);
  return (
    <AppShell brandSlug={brandSlug} isPreviewHost={isPreviewHost}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <AiCampaignCreatorClient brandSlug={brandSlug} isPreviewHost={isPreviewHost} />
      </div>
    </AppShell>
  );
}
