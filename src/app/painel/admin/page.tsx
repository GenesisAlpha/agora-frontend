import { AppShell } from '@/components/AppShell';
import { AdminDashboardClient } from '@/components/AdminDashboardClient';
import { DashboardNav } from '@/components/DashboardNav';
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <DashboardNav brandSlug={brandSlug} isPreviewHost={isPreviewHost} />
        <AdminDashboardClient brandSlug={brandSlug} isPreviewHost={isPreviewHost} />
      </div>
    </AppShell>
  );
}
