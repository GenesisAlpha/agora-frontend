import { AppShell } from '@/components/AppShell';
import { AuthClient } from '@/components/AuthClient';
import { getRequestBrand } from '@/lib/server-brand';

export const dynamic = 'force-dynamic';

export default async function EntrarPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { brandSlug, isPreviewHost } = await getRequestBrand(searchParams);
  return (
    <AppShell brandSlug={brandSlug} isPreviewHost={isPreviewHost}>
      <div className="max-w-lg mx-auto px-4 sm:px-6 py-14">
        <AuthClient brandSlug={brandSlug} isPreviewHost={isPreviewHost} />
      </div>
    </AppShell>
  );
}
