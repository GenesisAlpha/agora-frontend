import { AppShell } from '@/components/AppShell';
import { ContributorDashboardClient } from '@/components/ContributorDashboardClient';
import { DashboardNav } from '@/components/DashboardNav';
import { getRequestBrand } from '@/lib/server-brand';

export const dynamic = 'force-dynamic';

export default async function ContribuintePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { brandSlug, isPreviewHost } = await getRequestBrand(searchParams);
  return (
    <AppShell brandSlug={brandSlug} isPreviewHost={isPreviewHost}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <DashboardNav brandSlug={brandSlug} isPreviewHost={isPreviewHost} />
        <ContributorDashboardClient brandSlug={brandSlug} isPreviewHost={isPreviewHost} />
      </div>
    </AppShell>
  );
}
