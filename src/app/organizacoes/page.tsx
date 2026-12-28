import Link from 'next/link';
import { BadgeCheck, Building2, MapPin } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { sanitizeCampaignList, sanitizeCampaignTitle } from '@/lib/demo-campaigns';
import { apiFetchServer } from '@/lib/api';
import { getRequestBrand } from '@/lib/server-brand';

export const dynamic = 'force-dynamic';

export default async function OrganizacoesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { brandSlug, isPreviewHost } = await getRequestBrand(searchParams);
  const data = await apiFetchServer<{ items: any[] }>('/api/v1/organizations', { brand: brandSlug });
  const orgs = sanitizeCampaignList(data?.items || []);

  return (
    <AppShell brandSlug={brandSlug} isPreviewHost={isPreviewHost}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div>
          <div className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
            Diretório Institucional
          </div>
          <h1 className="text-3xl font-extrabold mt-1">Organizações Públicas</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
            Igrejas, associações, ONGs, clubes, criadores e coletivos verificados na plataforma AGORA.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {orgs.map((o) => (
            <Link
              key={o.id}
              href={`/organizacoes/${o.slug}${isPreviewHost ? `?brand=${brandSlug}` : ''}`}
              className="p-6 rounded-2xl agora-surface agora-card-hover space-y-3 block"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] uppercase font-mono-num px-2.5 py-1 rounded-full" style={{ background: 'var(--badge-bg)', color: 'var(--badge-text)' }}>
                  {o.org_type}
                </span>
                {o.verified_status === 'verified' && (
                  <span className="inline-flex items-center gap-1 text-xs text-emerald-400 font-semibold">
                    <BadgeCheck className="w-4 h-4" /> Verificada
                  </span>
                )}
              </div>
              <h2 className="font-bold text-lg flex items-center gap-2">
                <Building2 className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} /> {o.name}
              </h2>
              <p className="text-xs leading-relaxed line-clamp-3" style={{ color: 'var(--text-muted)' }}>
                {o.description}
              </p>
              <div className="pt-3 border-t flex items-center justify-between text-xs" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
                <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {o.location || 'Brasil'}</span>
                <span className="font-mono-num font-bold">{o.public_campaign_count} campanhas</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
