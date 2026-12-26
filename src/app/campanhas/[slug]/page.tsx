import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  BadgeCheck,
  CheckCircle2,
  Clock,
  Flag,
  Heart,
  MapPin,
  Share2,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { CampaignActionsClient } from '@/components/CampaignActionsClient';
import { apiFetchServer } from '@/lib/api';
import { BRAND_CONFIG, calcProgressPercent, formatMinorBRL } from '@/lib/brand';
import { getRequestBrand } from '@/lib/server-brand';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const { slug } = await params;
  const sp = await searchParams;
  const token = typeof sp.token === 'string' ? sp.token : '';
  const data = await apiFetchServer<{ campaign: any }>(
    `/api/v1/campaigns/${slug}${token ? `?token=${encodeURIComponent(token)}` : ''}`
  );
  const c = data?.campaign;
  if (!c || !c.indexable) {
    return {
      title: 'Campanha Privada ou Indisponível',
      robots: { index: false, follow: false },
    };
  }
  const brand = BRAND_CONFIG[c.primary_brand === 'ajudar' ? 'ajudar' : 'agora'];
  return {
    title: c.title,
    description: c.subtitle || c.whatsapp_summary,
    openGraph: {
      title: c.title,
      description: c.subtitle || c.whatsapp_summary,
      siteName: brand.name,
      type: 'article',
    },
  };
}

export default async function CampaignDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const token = typeof sp.token === 'string' ? sp.token : '';
  const { brandSlug, isPreviewHost } = await getRequestBrand(searchParams);

  const data = await apiFetchServer<{ campaign: any }>(
    `/api/v1/campaigns/${slug}${token ? `?token=${encodeURIComponent(token)}` : ''}`,
    { brand: brandSlug }
  );

  if (!data?.campaign) {
    notFound();
  }

  const c = data.campaign;
  const pct = calcProgressPercent(c.confirmed_amount_minor, c.goal_amount_minor);
  const brand = BRAND_CONFIG[brandSlug];
  const contributeHref = `/contribuir/${c.slug}?${new URLSearchParams({
    ...(isPreviewHost ? { brand: brandSlug } : {}),
    ...(token ? { token } : {}),
  }).toString()}`;

  return (
    <AppShell brandSlug={brandSlug} isPreviewHost={isPreviewHost}>
      <article className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Story Column */}
        <div className="lg:col-span-8 space-y-8">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-full font-bold uppercase" style={{ background: 'var(--badge-bg)', color: 'var(--badge-text)' }}>
                {c.category}
              </span>
              {c.visibility === 'private' && (
                <span className="px-2.5 py-1 rounded-full font-bold bg-rose-500/20 text-rose-400">
                  PRIVADA · NÃO INDEXADA
                </span>
              )}
              {c.is_demo && (
                <span className="px-2.5 py-1 rounded-full font-mono-num agora-elevated" style={{ color: 'var(--text-muted)' }}>
                  DADOS DEMONSTRATIVOS SANDBOX
                </span>
              )}
              {c.location && (
                <span className="inline-flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                  <MapPin className="w-3.5 h-3.5" /> {c.location}
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">{c.title}</h1>
            {c.subtitle && (
              <p className="text-base sm:text-lg" style={{ color: 'var(--text-secondary)' }}>
                {c.subtitle}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-4 pt-2 text-sm">
              <Link
                href={`/organizacoes/${c.organization_slug}${isPreviewHost ? `?brand=${brandSlug}` : ''}`}
                className="inline-flex items-center gap-2 font-semibold hover:underline"
              >
                <BadgeCheck className="w-4 h-4 text-emerald-400" />
                {c.organization_name}
              </Link>
              <span style={{ color: 'var(--text-muted)' }}>· Beneficiário: <strong>{c.beneficiary_name}</strong></span>
            </div>
          </div>

          {/* Story Card */}
          <section className="rounded-3xl p-6 sm:p-8 agora-surface space-y-4">
            <h2 className="text-lg font-bold">História & Propósito</h2>
            <div className="text-sm sm:text-base leading-relaxed whitespace-pre-line" style={{ color: 'var(--text-secondary)' }}>
              {c.story}
            </div>
          </section>

          {/* Non-Financial Project Milestones */}
          <section className="rounded-3xl p-6 sm:p-8 agora-surface space-y-5">
            <h2 className="text-lg font-bold">Marcos de Projeto (Não Financeiros)</h2>
            <div className="space-y-3">
              {(c.milestones || []).map((m: any) => (
                <div key={m.id} className="p-4 rounded-2xl agora-elevated flex items-start gap-3">
                  {m.status === 'achieved' ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <Clock className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--accent)' }} />
                  )}
                  <div>
                    <div className="font-bold text-sm">{m.title}</div>
                    <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{m.description}</p>
                    <span className="inline-block mt-2 text-[10px] uppercase font-mono-num px-2 py-0.5 rounded agora-surface">
                      {m.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Updates */}
          <section className="rounded-3xl p-6 sm:p-8 agora-surface space-y-5">
            <h2 className="text-lg font-bold">Atualizações da Campanha</h2>
            <div className="space-y-4">
              {(c.updates || []).map((u: any) => (
                <div key={u.id} className="p-4 rounded-2xl agora-elevated space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-sm">{u.title}</h3>
                    <span className="text-[11px] font-mono-num" style={{ color: 'var(--text-muted)' }}>
                      {new Date(u.created_at).toLocaleDateString('pt-BR')}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {u.body}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Transparency & Confirmed Contributions */}
          <section className="rounded-3xl p-6 sm:p-8 agora-surface space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <ShieldCheck className="w-5 h-5" style={{ color: 'var(--accent)' }} /> Transparência & Apoios Confirmados
              </h2>
              <span className="text-[11px] font-mono-num px-2 py-0.5 rounded agora-elevated">Apenas confirmados via webhook</span>
            </div>
            {c.transparency_note && (
              <p className="text-xs leading-relaxed p-3.5 rounded-xl agora-elevated" style={{ color: 'var(--text-secondary)' }}>
                {c.transparency_note}
              </p>
            )}
            <div className="space-y-2.5">
              {(c.recentContributions || []).map((ct: any) => (
                <div key={ct.id} className="p-3.5 rounded-xl agora-elevated flex items-center justify-between gap-4 text-xs">
                  <div>
                    <div className="font-bold">{ct.display_name}</div>
                    {ct.message && <p className="mt-0.5" style={{ color: 'var(--text-muted)' }}>{ct.message}</p>}
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono-num font-bold text-sm">{formatMinorBRL(ct.amount_minor)}</div>
                    <div className="text-[10px] font-mono-num" style={{ color: 'var(--text-muted)' }}>
                      SANDBOX · taxa {formatMinorBRL(ct.fee_minor)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Sticky Contribution Sidebar */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="sticky top-24 rounded-3xl p-6 agora-surface shadow-xl space-y-6">
            <div className="space-y-2">
              <div className="text-xs uppercase font-bold tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Total Confirmado (Sandbox)
              </div>
              <div className="text-3xl font-mono-num font-extrabold">
                {formatMinorBRL(c.confirmed_amount_minor)}
              </div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {c.goal_amount_minor
                  ? `de ${formatMinorBRL(c.goal_amount_minor)} (${pct}%) · ${c.confirmed_count} contribuições confirmadas`
                  : `${c.confirmed_count} contribuições confirmadas · Campanha permanente`}
              </div>
              <div className="w-full h-2.5 rounded-full overflow-hidden mt-2" style={{ background: 'var(--bg-elevated)' }}>
                <div
                  className="h-full rounded-full"
                  style={{ width: `${pct}%`, background: brandSlug === 'agora' ? '#F59E0B' : '#10B981' }}
                />
              </div>
            </div>

            <Link
              href={contributeHref}
              className="w-full agora-btn-primary py-4 rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg"
            >
              <Heart className="w-4 h-4" /> Apoiar via PagarPiX (Sandbox)
            </Link>

            <CampaignActionsClient
              campaignId={c.id}
              campaignTitle={c.title}
              campaignSlug={c.slug}
              brandSlug={brandSlug}
              whatsappSummary={c.whatsapp_summary}
              domain={brand.domain}
            />

            <div className="p-3.5 rounded-xl agora-elevated text-[11px] leading-relaxed space-y-1" style={{ color: 'var(--text-muted)' }}>
              <div className="font-semibold flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                <ShieldAlert className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} /> Aviso de Operação Sandbox
              </div>
              <p>
                Nenhum dinheiro real é cobrado ou custodiado nesta demonstração. O progresso contabiliza exclusivamente
                contribuições confirmadas por webhook assinado PagarPiX.
              </p>
            </div>
          </div>
        </aside>
      </article>
    </AppShell>
  );
}
