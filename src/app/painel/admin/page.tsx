import { AppShell } from '@/components/AppShell';
import { AdminDashboardClient } from '@/components/AdminDashboardClient';
import { DashboardShell } from '@/components/DashboardShell';
import { getRequestBrand } from '@/lib/server-brand';

export const dynamic = 'force-dynamic';

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { brandSlug, isPreviewHost } = await getRequestBrand(searchParams);
  return (
    <AppShell brandSlug={brandSlug} isPreviewHost={isPreviewHost}>
      <DashboardShell brandSlug={brandSlug} isPreviewHost={isPreviewHost}>
        <AdminDashboardClient brandSlug={brandSlug} isPreviewHost={isPreviewHost} />
      </DashboardShell>
    </AppShell>
  );
}
