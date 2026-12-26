import { AppShell } from '@/components/AppShell';
import { DashboardShell } from '@/components/DashboardShell';
import { OrgDashboardClient } from '@/components/OrgDashboardClient';
import { getRequestBrand } from '@/lib/server-brand';

export const dynamic = 'force-dynamic';

export default async function OrganizacaoPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { brandSlug, isPreviewHost } = await getRequestBrand(searchParams);
  return (
    <AppShell brandSlug={brandSlug} isPreviewHost={isPreviewHost}>
      <DashboardShell brandSlug={brandSlug} isPreviewHost={isPreviewHost}>
        <OrgDashboardClient brandSlug={brandSlug} isPreviewHost={isPreviewHost} />
      </DashboardShell>
    </AppShell>
  );
}
