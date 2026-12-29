import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  BadgeCheck,
  Clock,
  Heart,
  Infinity as InfinityIcon,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  UserCircle2,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { BorderGlow } from '@/components/bits/BorderGlow';
import { AnimatedCounter, CampaignCountdown } from '@/components/bits/Counter';
import { CampaignActionsClient } from '@/components/CampaignActionsClient';
import { CampaignCard } from '@/components/CampaignCard';
import { CampaignDigitalSupportBox } from '@/components/CampaignDigitalSupportBox';
import { CampaignGallery } from '@/components/CampaignGallery';
import { MobileContributeBar } from '@/components/MobileContributeBar';
import { PixLogo } from '@/components/PaymentBrandLogos';
import {
  apiFetchServer,
  getCampaignDisplayAmountMinor,
  getCampaignDisplaySupportersCount,
  getCampaignDurationType,
  getOperationalConfirmedMinor,
  isIllustrativeCampaign,
  normalizeGalleryImages,
  resolveMediaUrl,
  type CampaignSummary,
} from '@/lib/api';
import { BRAND_CONFIG, calcProgressPercent, formatMinorBRL, getCampaignVisualGradient } from '@/lib/brand';
import { getRequestBrand } from '@/lib/server-brand';
import { sanitizeCampaignList, sanitizeDisplayText, sanitizeCampaignTitle } from '@/lib/demo-campaigns';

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
  const cleanTitle = sanitizeCampaignTitle(c.title);
  return {
    title: cleanTitle,
    description: c.subtitle || c.whatsapp_summary,
    openGraph: {
      title: cleanTitle,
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
    apiFetchServer<{ items: CampaignSummary[] }>(`/api/v1/campaigns?brand=${brandSlug}&limit=12`, { brand: brandSlug }),
  ]);

  if (!data?.campaign) {
    notFound();
  }

  const c = {
    ...data.campaign,
    title: sanitizeCampaignTitle(data.campaign.title),
    organization_name: sanitizeCampaignTitle(data.campaign.organization_name),
  };
  const isIllustrative = isIllustrativeCampaign(c);
  const displayAmountMinor = getCampaignDisplayAmountMinor(c);
  const displaySupporters = getCampaignDisplaySupportersCount(c);
  const confirmedAmountMinor = getOperationalConfirmedMinor(c);
  const durationType = getCampaignDurationType(c);

  const relatedPool = sanitizeCampaignList(relatedData?.items || []);
  const related = relatedPool.filter((item) => item.slug !== c.slug).slice(0, 3);
  const pct = calcProgressPercent(displayAmountMinor, c.goal_amount_minor);
  const brand = BRAND_CONFIG[brandSlug];
  const coverUrl = resolveMediaUrl(c.cover_image_url);
  const hasCover = Boolean(coverUrl);

  const makeContributeHref = (amountMinor?: number) => {
    const qs = new URLSearchParams();
    if (isPreviewHost) qs.set('brand', brandSlug);
    if (token) qs.set('token', token);
    if (amountMinor) qs.set('amount', String(amountMinor));
    const q = qs.toString();
    return `/contribuir/${c.slug}${q ? `?${q}` : ''}`;
  };

  const galleryImages = normalizeGalleryImages(c);
  const organizerHref = `/organizacoes/${c.organization_slug}${isPreviewHost ? `?brand=${brandSlug}` : ''}`;

  return (
    <AppShell brandSlug={brandSlug} isPreviewHost={isPreviewHost}>
      {/* ── Cinematic cover band ── */}
      <section className="relative overflow-hidden border-b" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="relative h-[46vh] min-h-[340px] max-h-[520px]">
          {hasCover ? (
            <img
              src={coverUrl || undefined}
              alt=""
              referrerPolicy="no-referrer"
              fetchPriority="high"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0" style={{ background: getCampaignVisualGradient(c.category, brandSlug) }} />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(185deg, rgba(5,13,28,0.2) 0%, rgba(5,13,28,0.45) 45%, var(--bg-page) 100%)',
            }}
          />
        </div>
      </section>

      {/* Mobile contribute sentinel + bar (anchor right under the cover) */}
      <MobileContributeBar
        href={makeContributeHref()}
        label="Apoiar agora"
        amountMinor={displayAmountMinor}
        progressPercent={c.goal_amount_minor ? pct : 0}
      />

      <article className="max-w-7xl mx-auto px-4 sm:px-6 -mt-28 sm:-mt-36 relative z-10 pb-28 lg:pb-16 space-y-14">
        {/* ── Editorial title block ── */}
        <header className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-4 agora-reveal">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span
                className="px-3 py-1 rounded-full font-bold uppercase tracking-wider"
                style={{ background: 'rgba(201,155,66,0.22)', color: '#F2D48A', border: '1px solid rgba(242,212,138,0.4)' }}
              >
                {c.category}
              </span>
              <span className="px-3 py-1 rounded-full font-medium agora-surface inline-flex items-center gap-1">
                {durationType === 'permanent' ? (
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
                  PRIVADA · ACESSO RESTRITO
                </span>
              )}
              {isIllustrative && (
                <span
                  className="px-3 py-1 rounded-full font-medium agora-surface"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Conteúdo ilustrativo de apresentação
                </span>
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.08] max-w-3xl">
              {c.title}
            </h1>
            {c.subtitle && (
              <p className="text-base sm:text-lg max-w-2xl" style={{ color: 'var(--text-secondary)' }}>
                {c.subtitle}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm pt-2" style={{ color: 'var(--text-secondary)' }}>
              <Link href={organizerHref} className="inline-flex items-center gap-1.5 font-semibold hover:underline">
                <BadgeCheck className="w-4 h-4 text-emerald-400" />
                {c.organization_name}
              </Link>
              <span className="inline-flex items-center gap-1.5">
                <UserCircle2 className="w-4 h-4" /> Beneficiário: <strong>{c.beneficiary_name}</strong>
              </span>
              {c.promoter_name && (
                <span className="inline-flex items-center gap-1.5">
                  Promotor: <strong>{sanitizeCampaignTitle(c.promoter_name)}</strong>
                </span>
              )}
              {c.location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> {c.location}
                </span>
              )}
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* ── Main narrative column ── */}
          <div className="lg:col-span-8 space-y-10">
            {galleryImages.length > 0 && (
              <CampaignGallery images={galleryImages}  />
            )}

            {/* Narrative */}
            <section className="rounded-3xl p-6 sm:p-8 agora-surface space-y-4">
              <h2 className="font-display text-lg font-bold">História &amp; Propósito</h2>
              <div
                className="text-sm sm:text-base leading-relaxed whitespace-pre-line"
                style={{ color: 'var(--text-secondary)' }}
              >
                {c.story}
              </div>
            </section>

            {/* Milestones — non-financial timeline */}
            {(c.milestones || []).length > 0 && (
              <section className="rounded-3xl p-6 sm:p-8 agora-surface space-y-5">
                <h2 className="font-display text-lg font-bold">Marcos de Projeto (Não Financeiros)</h2>
                <ol className="relative space-y-4 before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-px" style={{ borderColor: 'var(--border-subtle)' }}>
                  {(c.milestones || []).map((m: any) => (
                    <li key={m.id} className="relative pl-8">
                      <span
                        className="absolute left-0 top-1.5 w-[15px] h-[15px] rounded-full border-2"
                        style={{
                          background: m.status === 'achieved' ? '#10B981' : 'var(--bg-elevated)',
                          borderColor: m.status === 'achieved' ? '#10B981' : 'var(--accent)',
                        }}
                      />
                      <div className="font-display font-bold text-sm">
                        {m.title}
                        <span
                          className="ml-2 text-[10px] uppercase font-mono-num px-2 py-0.5 rounded"
                          style={{
                            color: m.status === 'achieved' ? '#34D399' : m.status === 'in_progress' ? 'var(--badge-text)' : 'var(--text-muted)',
                            background: 'var(--bg-elevated)',
                          }}
                        >
                          {m.status === 'achieved' ? 'concluído' : m.status === 'in_progress' ? 'em curso' : 'planeado'}
                        </span>
                      </div>
                      <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--text-muted)' }}>{sanitizeDisplayText(m.description)}</p>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {/* Updates */}
            {(c.updates || []).length > 0 && (
              <section className="rounded-3xl p-6 sm:p-8 agora-surface space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-bold">Atualizações da Campanha</h2>

                </div>
                <div className="space-y-4">
                  {(c.updates || []).map((u: any) => (
                    <div key={u.id} className="p-4 rounded-2xl agora-elevated space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display font-bold text-sm">{u.title}</h3>
                        <span className="text-[11px] font-mono-num shrink-0" style={{ color: 'var(--text-muted)' }}>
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
            )}

            {/* Campaign Digital Product Support (10/20/30/50/100 BRL/EUR/USD) */}
            <CampaignDigitalSupportBox
              campaignId={c.id}
              campaignTitle={c.title}
              initialProduct={c.digitalProduct}
              brandSlug={brandSlug}
              isPreviewHost={isPreviewHost}
            />

            {/* Transparency */}
            <section className="rounded-3xl p-6 sm:p-8 agora-surface space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5" style={{ color: 'var(--accent)' }} /> Transparência &amp; Prestação de Contas
                </h2>
                <span className="text-[11px] font-mono-num px-2.5 py-0.5 rounded-full agora-elevated">
                  Confirmação automática via PIX
                </span>
              </div>
              {isIllustrative && (
                <p className="text-xs leading-relaxed p-3.5 rounded-xl border" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
                  Esta campanha integra o catálogo ilustrativo de apresentação da plataforma. Os valores apresentados servem apenas para demonstração e não correspondem a fundos disponíveis para levantamento.
                </p>
              )}
              {c.transparency_note && (
                <p className="text-xs sm:text-sm leading-relaxed p-3.5 rounded-xl agora-elevated" style={{ color: 'var(--text-secondary)' }}>
                  {sanitizeDisplayText(c.transparency_note)}
                </p>
              )}
              {(c.recentContributions || []).length > 0 && (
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
                          taxa {formatMinorBRL(ct.fee_minor)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* ── Sticky contribution sidebar ── */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 rounded-3xl p-6 agora-surface shadow-2xl space-y-6">
              <div className="space-y-2.5">
                <div className="text-xs uppercase font-bold tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  {isIllustrative ? 'Referência Ilustrativa' : 'Valor Confirmado'}
                </div>
                <div className="text-3xl font-extrabold">
                  <AnimatedCounter value={displayAmountMinor} format="currency_minor" />
                </div>
                {isIllustrative && (
                  <div className="text-[11px] font-mono-num" style={{ color: 'var(--text-muted)' }}>
                    Confirmado na plataforma: <strong>{formatMinorBRL(confirmedAmountMinor)}</strong>
                  </div>
                )}
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {c.goal_amount_minor ? (
                    <>
                      de {formatMinorBRL(c.goal_amount_minor)} (<AnimatedCounter value={pct} format="percent" />) ·{' '}
                      <AnimatedCounter value={displaySupporters} /> apoios
                    </>
                  ) : (
                    <>
                      <AnimatedCounter value={displaySupporters} /> apoios · Iniciativa permanente
                    </>
                  )}
                </div>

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

              <CampaignCountdown endsAt={c.ends_at} campaignType={durationType} />

              <div className="space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  Escolha rápida (BRL)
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
                  className="w-full agora-btn-primary agora-sheen py-4 rounded-[14px] font-display font-bold text-sm flex items-center justify-center gap-2.5"
                >
                  <PixLogo className="w-5 h-5" /> PIX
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
                  <ShieldAlert className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />{' '}
                  Pagamento seguro via PIX
                </div>
                <p>
                  Contribuição mínima de R$ 10,00 com confirmação automática. Sem necessidade de criar conta.
                </p>
              </div>
            </div>
          </aside>
        </div>

        {/* ── Related campaigns ── */}
        {related.length > 0 && (
          <section className="space-y-6 pt-4 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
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
