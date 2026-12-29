import { AppShell } from '@/components/AppShell';
import { DashboardShell } from '@/components/DashboardShell';
import { DigitalLibraryClient } from '@/components/DigitalLibraryClient';
import { getRequestBrand } from '@/lib/server-brand';

export const dynamic = 'force-dynamic';

export default async function BibliotecaPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { brandSlug, isPreviewHost } = await getRequestBrand(searchParams);

  return (
    <AppShell brandSlug={brandSlug} isPreviewHost={isPreviewHost}>
      <DashboardShell brandSlug={brandSlug} isPreviewHost={isPreviewHost}>
        <DigitalLibraryClient brandSlug={brandSlug} isPreviewHost={isPreviewHost} />
      </DashboardShell>
    </AppShell>
  );
}
