import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  BadgeCheck,
  CheckCircle2,
  Clock,
  Heart,
  Infinity as InfinityIcon,
  MapPin,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { BorderGlow } from '@/components/bits/BorderGlow';
import { AnimatedCounter, CampaignCountdown } from '@/components/bits/Counter';
import { CampaignActionsClient } from '@/components/CampaignActionsClient';
import { CampaignCard } from '@/components/CampaignCard';
import { apiFetchServer, type CampaignSummary } from '@/lib/api';
import { BRAND_CONFIG, calcProgressPercent, formatMinorBRL, getCampaignVisualGradient } from '@/lib/brand';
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

  const [data, relatedData] = await Promise.all([
    apiFetchServer<{ campaign: any }>(
      `/api/v1/campaigns/${slug}${token ? `?token=${encodeURIComponent(token)}` : ''}`,
      { brand: brandSlug }
    ),
    apiFetchServer<{ items: CampaignSummary[] }>(`/api/v1/campaigns?brand=${brandSlug}&limit=4`, { brand: brandSlug }),
  ]);

  if (!data?.campaign) {
    notFound();
  }

  const c = data.campaign;
  const related = (relatedData?.items || []).filter((item) => item.slug !== c.slug).slice(0, 3);
  const pct = calcProgressPercent(c.confirmed_amount_minor, c.goal_amount_minor);
  const brand = BRAND_CONFIG[brandSlug];

  const makeContributeHref = (amountMinor?: number) => {
    const qs = new URLSearchParams();
    if (isPreviewHost) qs.set('brand', brandSlug);
    if (token) qs.set('token', token);
    if (amountMinor) qs.set('amount', String(amountMinor));
    const q = qs.toString();
    return `/contribuir/${c.slug}${q ? `?${q}` : ''}`;
  };

  return (
    <AppShell brandSlug={brandSlug} isPreviewHost={isPreviewHost}>
      <article className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Narrative & Gallery Column */}
          <div className="lg:col-span-8 space-y-8">
            {/* Premium Campaign Visual Showcase */}
            <div
              className="rounded-3xl p-6 sm:p-10 border relative overflow-hidden min-h-[260px] flex flex-col justify-between gap-6"
              style={{
                background: getCampaignVisualGradient(c.category, brandSlug),
                borderColor: 'var(--border-strong)',
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="px-3 py-1 rounded-full font-bold uppercase tracking-wider bg-black/40 text-amber-200">
                    {c.category}
                  </span>
                  <span className="px-3 py-1 rounded-full font-medium bg-black/30 text-white/90 inline-flex items-center gap-1">
                    {c.campaign_type === 'permanent' ? (
                      <>
                        <InfinityIcon className="w-3.5 h-3.5" /> Iniciativa Permanente
                      </>
                    ) : (
                      <>
                        <Clock className="w-3.5 h-3.5" /> Campanha Temporária
                      </>
                    )}
                  </span>
                  {c.visibility === 'private' && (
                    <span className="px-3 py-1 rounded-full font-bold bg-rose-500/30 text-rose-200">
                      PRIVADA · NÃO INDEXADA
                    </span>
                  )}
                </div>
                {c.is_demo && (
                  <span className="text-[10px] font-mono-num px-2.5 py-1 rounded-full bg-black/40 text-slate-300">
                    DEMO SANDBOX
                  </span>
                )}
              </div>

              <div className="space-y-3">
                <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
                  {c.title}
                </h1>
                {c.subtitle && <p className="text-sm sm:text-base text-slate-200 max-w-2xl">{c.subtitle}</p>}
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-200 pt-2 border-t border-white/10">
                <Link
                  href={`/organizacoes/${c.organization_slug}${isPreviewHost ? `?brand=${brandSlug}` : ''}`}
                  className="inline-flex items-center gap-1.5 font-semibold hover:underline"
                >
                  <BadgeCheck className="w-4 h-4 text-emerald-400" />
                  {c.organization_name}
                </Link>
                <span>· Beneficiário: <strong>{c.beneficiary_name}</strong></span>
                {c.location && (
                  <span className="inline-flex items-center gap-1 text-slate-300">
                    <MapPin className="w-3.5 h-3.5" /> {c.location}
                  </span>
                )}
              </div>
            </div>

            {/* Narrative */}
            <section className="rounded-3xl p-6 sm:p-8 agora-surface space-y-4">
              <h2 className="font-display text-lg font-bold">História & Propósito</h2>
              <div className="text-sm sm:text-base leading-relaxed whitespace-pre-line" style={{ color: 'var(--text-secondary)' }}>
                {c.story}
              </div>
            </section>

            {/* Non-Financial Milestones */}
            <section className="rounded-3xl p-6 sm:p-8 agora-surface space-y-5">
              <h2 className="font-display text-lg font-bold">Marcos de Projeto (Não Financeiros)</h2>
              <div className="space-y-3">
                {(c.milestones || []).map((m: any) => (
                  <div key={m.id} className="p-4 rounded-2xl agora-elevated flex items-start gap-3">
                    {m.status === 'achieved' ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <Clock className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--accent)' }} />
                    )}
                    <div>
                      <div className="font-display font-bold text-sm">{m.title}</div>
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
              <h2 className="font-display text-lg font-bold">Atualizações da Campanha</h2>
              <div className="space-y-4">
                {(c.updates || []).map((u: any) => (
                  <div key={u.id} className="p-4 rounded-2xl agora-elevated space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display font-bold text-sm">{u.title}</h3>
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
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5" style={{ color: 'var(--accent)' }} /> Transparência & Apoios Confirmados
                </h2>
                <span className="text-[11px] font-mono-num px-2.5 py-0.5 rounded-full agora-elevated">
                  Confirmados via webhook HMAC
                </span>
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

          {/* Sticky Premium Contribution Sidebar */}
          <aside className="lg:col-span-4 space-y-5">
            <div className="sticky top-24 rounded-3xl p-6 agora-surface shadow-2xl space-y-6">
              <div className="space-y-2.5">
                <div className="text-xs uppercase font-bold tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  Valor Confirmado (Sandbox)
                </div>
                <div className="text-3xl font-extrabold">
                  <AnimatedCounter value={c.confirmed_amount_minor} format="currency_minor" />
                </div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {c.goal_amount_minor ? (
                    <>
                      de {formatMinorBRL(c.goal_amount_minor)} (<AnimatedCounter value={pct} format="percent" />) ·{' '}
                      <AnimatedCounter value={c.confirmed_count} /> apoios
                    </>
                  ) : (
                    <>
                      <AnimatedCounter value={c.confirmed_count} /> apoios confirmados · Iniciativa permanente
                    </>
                  )}
                </div>

                {/* Animated Progress Bar */}
                <div className="w-full h-2.5 rounded-full overflow-hidden mt-2" style={{ background: 'var(--bg-elevated)' }}>
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${pct}%`,
                      background:
                        brandSlug === 'agora'
                          ? 'linear-gradient(90deg, #C99B42 0%, #F2D48A 100%)'
                          : 'linear-gradient(90deg, #0F4C5C 0%, #10B981 100%)',
                    }}
                  />
                </div>
              </div>

              {/* Real Countdown Counter (ONLY for temporary campaigns with real ends_at) */}
              <CampaignCountdown endsAt={c.ends_at} campaignType={c.campaign_type} />

              {/* Quick Contribution Selection */}
              <div className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  Escolha rápida (Sandbox BRL)
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[2500, 5000, 10000].map((minor) => (
                    <Link
                      key={minor}
                      href={makeContributeHref(minor)}
                      className="py-2 rounded-xl text-center font-mono-num text-xs font-bold agora-elevated hover:border-current transition-colors"
                    >
                      {formatMinorBRL(minor)}
                    </Link>
                  ))}
                </div>
              </div>

              <BorderGlow className="w-full" radiusClass="rounded-2xl">
                <Link
                  href={makeContributeHref()}
                  className="w-full agora-btn-primary py-4 rounded-[14px] font-display font-bold text-sm flex items-center justify-center gap-2"
                >
                  <Heart className="w-4 h-4" /> Apoiar via PagarPiX (Sandbox)
                </Link>
              </BorderGlow>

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
                  Nenhum dinheiro real é cobrado ou custodiado nesta demonstração. O progresso reflete exclusivamente
                  contribuições confirmadas por webhook assinado PagarPiX.
                </p>
              </div>
            </div>
          </aside>
        </div>

        {/* Related Campaigns */}
        {related.length > 0 && (
          <section className="space-y-6 pt-6 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold">Campanhas relacionadas</h2>
              <Link href={`/explorar${isPreviewHost ? `?brand=${brandSlug}` : ''}`} className="text-xs font-semibold hover:underline" style={{ color: 'var(--accent)' }}>
                Explorar mais
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((item) => (
                <CampaignCard key={item.id} campaign={item} brandSlug={brandSlug} isPreviewHost={isPreviewHost} />
              ))}
            </div>
          </section>
        )}
      </article>
    </AppShell>
  );
}
