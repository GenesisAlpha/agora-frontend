import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BadgeCheck, MapPin, Users } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { sanitizeCampaignList, sanitizeDisplayText, sanitizeCampaignTitle } from '@/lib/demo-campaigns';
import { CampaignCard } from '@/components/CampaignCard';
import { apiFetchServer } from '@/lib/api';
import { getRequestBrand } from '@/lib/server-brand';

export const dynamic = 'force-dynamic';

export default async function OrganizationDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const { brandSlug, isPreviewHost } = await getRequestBrand(searchParams);
  const data = await apiFetchServer<{ organization: any; campaigns: any[]; communities: any[] }>(
    `/api/v1/organizations/${slug}`,
    { brand: brandSlug }
  );
  if (!data?.organization) notFound();

  const org = {
    ...data.organization,
    name: sanitizeCampaignTitle(data.organization.name),
    description: sanitizeDisplayText(data.organization.description),
  };
  const campaigns = sanitizeCampaignList(data.campaigns || []);
  const communities = sanitizeCampaignList(data.communities || []);

  return (
    <AppShell brandSlug={brandSlug} isPreviewHost={isPreviewHost}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        <div className="rounded-3xl p-8 agora-surface space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-full font-mono-num uppercase" style={{ background: 'var(--badge-bg)', color: 'var(--badge-text)' }}>
              {org.org_type}
            </span>
            <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
              <BadgeCheck className="w-4 h-4" /> Organização {org.verified_status}
            </span>
            {org.location && (
              <span className="inline-flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                <MapPin className="w-3.5 h-3.5" /> {org.location}
              </span>
            )}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold">{org.name}</h1>
          <p className="text-sm sm:text-base max-w-3xl leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {org.description}
          </p>
        </div>

        {communities.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Users className="w-5 h-5" style={{ color: 'var(--accent)' }} /> Comunidades Ligadas
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {communities.map((cm) => (
                <Link
                  key={cm.id}
                  href={`/comunidades/${cm.slug}${isPreviewHost ? `?brand=${brandSlug}` : ''}`}
                  className="p-5 rounded-2xl agora-surface agora-card-hover block"
                >
                  <div className="font-bold">{cm.name}</div>
                  <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{cm.description}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="space-y-4">
          <h2 className="text-xl font-bold">Campanhas Públicas ({campaigns.length})</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {campaigns.map((c) => (
              <CampaignCard
                key={c.id}
                campaign={{ ...c, organization_name: org.name, organization_slug: org.slug, organization_id: org.id, organization_type: org.org_type, organization_verified_status: org.verified_status, visibility: 'public', status: 'published', beneficiary_name: org.name, location: org.location, currency: 'BRL', is_featured: false }}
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
