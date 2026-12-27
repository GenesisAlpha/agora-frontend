import Link from 'next/link';
import { Users } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { sanitizeCampaignList, sanitizeCampaignTitle } from '@/lib/demo-campaigns';
import { apiFetchServer } from '@/lib/api';
import { getRequestBrand } from '@/lib/server-brand';

export const dynamic = 'force-dynamic';

export default async function ComunidadesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { brandSlug, isPreviewHost } = await getRequestBrand(searchParams);
  const data = await apiFetchServer<{ items: any[] }>('/api/v1/communities', { brand: brandSlug });
  const communities = sanitizeCampaignList(data?.items || []);

  return (
    <AppShell brandSlug={brandSlug} isPreviewHost={isPreviewHost}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div>
          <div className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
            Espaços Públicos
          </div>
          <h1 className="text-3xl font-extrabold mt-1">Comunidades Abertas</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
            Acompanhe iniciativas permanentes, igrejas e associações com governança transparente.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {communities.map((cm) => (
            <Link
              key={cm.id}
              href={`/comunidades/${cm.slug}${isPreviewHost ? `?brand=${brandSlug}` : ''}`}
              className="p-6 rounded-2xl agora-surface agora-card-hover space-y-3 block"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="px-2.5 py-0.5 rounded-full font-bold uppercase" style={{ background: 'var(--badge-bg)', color: 'var(--badge-text)' }}>
                  {cm.brand_slug}
                </span>
                <span className="font-mono-num font-bold" style={{ color: 'var(--accent)' }}>
                  {cm.member_count} membros
                </span>
              </div>
              <h2 className="font-bold text-lg flex items-center gap-2">
                <Users className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} /> {cm.name}
              </h2>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>{cm.description}</p>
              <div className="text-xs pt-2 border-t" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
                Mantida por <strong>{cm.organization_name}</strong>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
