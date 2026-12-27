import { notFound } from 'next/navigation';
import { Users } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { sanitizeCampaignList, sanitizeDisplayText, sanitizeCampaignTitle } from '@/lib/demo-campaigns';
import { CampaignCard } from '@/components/CampaignCard';
import { apiFetchServer } from '@/lib/api';
import { getRequestBrand } from '@/lib/server-brand';

export const dynamic = 'force-dynamic';

export default async function CommunityDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const { brandSlug, isPreviewHost } = await getRequestBrand(searchParams);
  const data = await apiFetchServer<{ community: any; campaigns: any[] }>(`/api/v1/communities/${slug}`, {
    brand: brandSlug,
  });
  if (!data?.community) notFound();

  const community = {
    ...data.community,
    name: sanitizeCampaignTitle(data.community.name),
    organization_name: sanitizeCampaignTitle(data.community.organization_name),
    description: sanitizeDisplayText(data.community.description),
  }, campaigns = sanitizeCampaignList(data.campaigns || []);

  return (
    <AppShell brandSlug={brandSlug} isPreviewHost={isPreviewHost}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        <div className="rounded-3xl p-8 agora-surface space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase" style={{ color: 'var(--accent)' }}>
            <Users className="w-4 h-4" /> Comunidade Pública · {community.member_count} membros
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold">{community.name}</h1>
          <p className="text-sm sm:text-base max-w-3xl" style={{ color: 'var(--text-secondary)' }}>
            {community.description}
          </p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Organização mantenedora: <strong>{community.organization_name}</strong>
          </p>
        </div>

        <section className="space-y-4">
          <h2 className="text-xl font-bold">Campanhas da Comunidade ({campaigns.length})</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {campaigns.map((c) => (
              <CampaignCard
                key={c.id}
                campaign={{
                  ...c,
                  organization_id: community.organization_id,
                  organization_slug: community.organization_slug,
                  organization_name: community.organization_name,
                  organization_type: community.organization_type,
                  organization_verified_status: 'verified',
                  visibility: 'public',
                  status: 'published',
                  beneficiary_name: community.organization_name,
                  location: '',
                  currency: 'BRL',
                  is_featured: false,
                }}
                brandSlug={brandSlug}
                isPreviewHost={isPreviewHost}
              />
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
