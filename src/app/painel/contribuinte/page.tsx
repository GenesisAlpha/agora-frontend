import { AppShell } from '@/components/AppShell';
import { ContributorDashboardClient } from '@/components/ContributorDashboardClient';
import { DashboardShell } from '@/components/DashboardShell';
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
      <DashboardShell brandSlug={brandSlug} isPreviewHost={isPreviewHost}>
        <ContributorDashboardClient brandSlug={brandSlug} isPreviewHost={isPreviewHost} />
      </DashboardShell>
    </AppShell>
  );
}
