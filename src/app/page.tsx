import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Church,
  Compass,
  HandCoins,
  HeartHandshake,
  Layers,
  Lock,
  Megaphone,
  QrCode,
  Sparkles,
  Users,
  Wand2,
} from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { BorderGlow } from '@/components/bits/BorderGlow';
import { AnimatedCounter } from '@/components/bits/Counter';
import { DomeGallery, type DomeItem } from '@/components/bits/DomeGallery';
import { GridMotion, type GridMotionItem } from '@/components/bits/GridMotion';
import { CampaignCard } from '@/components/CampaignCard';
import { CinematicHero } from '@/components/home/CinematicHero';
import { CategoryBento, type BentoCategory } from '@/components/home/CategoryBento';
import {
  apiFetchServer,
  getCampaignDisplayAmountMinor,
  getCampaignDisplaySupportersCount,
  getOperationalConfirmedMinor,
  isIllustrativeCampaign,
  resolveMediaUrl,
  type CampaignSummary,
} from '@/lib/api';
import { BRAND_CONFIG, calcProgressPercent, formatMinorBRL } from '@/lib/brand';
import { getRequestBrand } from '@/lib/server-brand';
import { AGORA_CATEGORY_IMAGE, sanitizeCampaignList, sanitizeCampaignTitle } from '@/lib/demo-campaigns';

export const dynamic = 'force-dynamic';

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { brandSlug, isPreviewHost } = await getRequestBrand(searchParams);
  const brand = BRAND_CONFIG[brandSlug];
  const withBrand = (href: string) =>
    isPreviewHost ? `${href}${href.includes('?') ? '&' : '?'}brand=${brandSlug}` : href;

  const [campaignsData, orgsData, communitiesData] = await Promise.all([
    apiFetchServer<{ items: CampaignSummary[] }>(`/api/v1/campaigns?brand=${brandSlug}&limit=50`, { brand: brandSlug }),
    apiFetchServer<{ items: any[] }>(`/api/v1/organizations`, { brand: brandSlug }),
    apiFetchServer<{ items: any[] }>(`/api/v1/communities`, { brand: brandSlug }),
  ]);

  const backendCampaigns = sanitizeCampaignList(campaignsData?.items || []);
  const allCampaigns = backendCampaigns;
  const orgs = sanitizeCampaignList(orgsData?.items || []).slice(0, 4);
  const communities = sanitizeCampaignList(communitiesData?.items || []).slice(0, 4);

  // Operational metrics come strictly from confirmed non-illustrative campaigns.
  const operationalCampaigns = allCampaigns.filter((c) => !isIllustrativeCampaign(c));
  const totalConfirmedMinor = operationalCampaigns.reduce((acc, c) => acc + getOperationalConfirmedMinor(c), 0);
  const totalSupporters = operationalCampaigns.reduce((acc, c) => acc + Number(c.confirmed_count || 0), 0);

  const featuredCampaigns = allCampaigns.filter((c) => c.is_featured).slice(0, 3);
  const spotlight = featuredCampaigns[0];
  const featuredRest = featuredCampaigns.slice(1, 3);
  const recentCampaigns = allCampaigns.filter((c) => c.slug !== spotlight?.slug).slice(0, 6);

  const withImages = allCampaigns.filter((c) => c.cover_image_url);
  const noImages = allCampaigns.filter((c) => !c.cover_image_url);

  const gridItems: GridMotionItem[] = [
    ...withImages.map((c) => ({
      id: c.id,
      title: c.title,
      subtitle: c.organization_name,
      category: c.category,
      href: withBrand(c.slug === 'micaela' && brandSlug === 'ajudar' ? '/micaela' : `/campanhas/${c.slug}`),
      image: resolveMediaUrl(c.cover_image_url),
      amountMinor: getCampaignDisplayAmountMinor(c),
    })),
    ...noImages.slice(0, 6).map((c) => ({
      id: `g-${c.id}`,
      title: c.title,
      subtitle: c.organization_name,
      category: c.category,
      href: withBrand(c.slug === 'micaela' && brandSlug === 'ajudar' ? '/micaela' : `/campanhas/${c.slug}`),
      image: null,
      amountMinor: getCampaignDisplayAmountMinor(c),
    })),
    ...communities.map((cm: any) => ({
      id: `cm-${cm.id}`,
      title: sanitizeCampaignTitle(cm.name),
      subtitle: `${cm.member_count} membros`,
      category: 'comunidades',
      href: withBrand(`/comunidades/${cm.slug}`),
      image: null,
    })),
  ];

  const domeSource = withImages.length >= 4 ? withImages : allCampaigns;
  const domeItems: DomeItem[] = [
    ...domeSource.slice(0, 7).map((c) => ({
      id: c.id,
      title: c.title,
      subtitle: c.subtitle,
      badge: c.category,
      meta: c.organization_name,
      href: withBrand(c.slug === 'micaela' && brandSlug === 'ajudar' ? '/micaela' : `/campanhas/${c.slug}`),
      image: resolveMediaUrl(c.cover_image_url),
      amountMinor: getCampaignDisplayAmountMinor(c),
    })),
    ...communities.slice(0, 1).map((cm: any) => ({
      id: `d-cm-${cm.id}`,
      title: sanitizeCampaignTitle(cm.name),
      subtitle: cm.description,
      badge: 'Comunidade',
      meta: `${cm.member_count} membros ativos`,
      href: withBrand(`/comunidades/${cm.slug}`),
      image: null,
    })),
  ];

  const bentoCategories: BentoCategory[] = brand.categories.map((cat) => ({
    ...cat,
    image: brandSlug === 'agora' ? AGORA_CATEGORY_IMAGE[cat.slug] ?? null : null,
  }));

  const howItWorks = [
    {
      n: '01',
      icon: Wand2,
      title: 'Criar com o Assistente IA',
      desc: 'Descreva a causa em texto ou áudio: a IA estrutura a narrativa para revisão humana e publica em minutos.',
    },
    {
      n: '02',
      icon: Megaphone,
      title: 'Mobilizar a comunidade',
      desc: 'Kit WhatsApp, card social e story vertical prontos para partilhar — públicos, igrejas, associações e famílias.',
    },
    {
      n: '03',
      icon: HandCoins,
      title: 'Receber contribuições',
      desc: 'Pagamento seguro via PIX com confirmação automática da contribuição antes de somar ao progresso.',
    },
    {
      n: '04',
      icon: CheckCircle2,
      title: 'Acompanhar resultados',
      desc: 'Atualizações, marcos não financeiros e prestação de contas em painel aberto — do propósito à entrega.',
    },
  ];

  const segments = [
    { icon: Church, label: 'Igrejas', desc: 'Campanhas permanentes, obras e ação social com prestação de contas paroquial.' },
    { icon: Building2, label: 'Associações', desc: 'Múltiplas campanhas por instituição com equipas e permissões isoladas.' },
    { icon: Users, label: 'Comunidades privadas', desc: 'Espaços fechados por convite para famílias e grupos de apoio.' },
    { icon: HeartHandshake, label: 'Famílias', desc: 'Mobilização solidária rápida, com dignidade e sem exposição indevida.' },
    { icon: Megaphone, label: 'Organizadores', desc: 'Projetos culturais, desportivos e sociais com curadoria própria.' },
    { icon: Layers, label: 'Instituições', desc: 'Painel institucional multi-campanha com auditoria de edições.' },
  ];

  return (
    <AppShell brandSlug={brandSlug} isPreviewHost={isPreviewHost}>
      {/* 1. CINEMATIC HERO — Particle Rays WebGL + metallic emblem stage */}
      <CinematicHero
        brandSlug={brandSlug}
        isPreviewHost={isPreviewHost}
        eyebrow={brand.eyebrow}
        titleLead={brandSlug === 'agora' ? 'Grandes coisas' : brand.heroTitle.split(' ').slice(0, 2).join(' ')}
        titleAccent={
          brandSlug === 'agora'
            ? 'começam em comunidade.'
            : brand.heroTitle.split(' ').slice(2).join(' ')
        }
        subtitle={brand.heroSubtitle}
        ctaPrimary={brand.ctaPrimary}
        ctaSecondary={brand.ctaSecondary}
        metrics={[
          { label: 'Total Confirmado', value: totalConfirmedMinor, format: 'currency_minor' },
          { label: 'Apoios', value: totalSupporters },
          { label: 'Organizações', value: orgs.length },
        ]}
        institution={{
          title: brandSlug === 'agora' ? 'Transparência Verificável' : 'Solidariedade Transparente',
          subtitle: 'Pagamento seguro via PIX · Confirmação automática',
          badge: 'PIX Seguro',
        }}
      />

      {/* 2. CATEGORY BENTO — photographic discovery grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-7">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
              Descoberta por Causa
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Um universo de comunidades em movimento
            </h2>
            <p className="text-sm max-w-2xl" style={{ color: 'var(--text-muted)' }}>
              Igrejas, associações, famílias, proteção animal, educação, cultura e desporto — explore por onde a sua causa vive.
            </p>
          </div>
          <Link href={withBrand('/explorar')} className="text-xs font-semibold hover:underline inline-flex items-center gap-1 shrink-0" style={{ color: 'var(--accent)' }}>
            Ver diretório completo <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <CategoryBento categories={bentoCategories} brandSlug={brandSlug} isPreviewHost={isPreviewHost} />
      </section>

      {/* 3. FEATURED CAMPAIGNS — editorial spotlight + premium cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-7">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
              Curadoria {brand.name}
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">Campanhas em destaque</h2>
          </div>
          <Link href={withBrand('/explorar')} className="text-xs font-semibold hover:underline inline-flex items-center gap-1 shrink-0" style={{ color: 'var(--accent)' }}>
            Explorar todas <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {spotlight ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Wide editorial spotlight */}
            <Link
              href={withBrand(`/campanhas/${spotlight.slug}`)}
              className="lg:col-span-1 group relative rounded-3xl overflow-hidden border agora-card-hover agora-media min-h-[420px] flex flex-col justify-end"
              style={{ borderColor: 'var(--border-strong)' }}
            >
              {resolveMediaUrl(spotlight.cover_image_url) ? (
                <img
                  src={resolveMediaUrl(spotlight.cover_image_url) || undefined}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover"
                />
              ) : (
                <div className="absolute inset-0" style={{ background: 'var(--bg-elevated)' }} />
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(192deg, rgba(5,13,28,0.05) 20%, rgba(5,13,28,0.45) 55%, rgba(5,13,28,0.94) 100%)',
                }}
              />
              <div className="relative p-6 sm:p-7 space-y-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full"
                    style={{ background: 'rgba(201,155,66,0.24)', color: '#F2D48A', border: '1px solid rgba(242,212,138,0.4)' }}
                  >
                    {spotlight.category}
                  </span>
                </div>
                <h3 className="font-display text-2xl font-bold text-white leading-tight max-w-md">
                  {spotlight.title}
                </h3>
                <p className="text-sm text-slate-300 line-clamp-2 max-w-lg">{spotlight.subtitle}</p>
                <div className="pt-2">
                  <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.14)' }}>
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${calcProgressPercent(getCampaignDisplayAmountMinor(spotlight), spotlight.goal_amount_minor)}%`,
                        background: 'linear-gradient(90deg, #C99B42 0%, #F2D48A 100%)',
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between mt-2.5 text-xs text-slate-300">
                    <span className="font-mono-num font-bold text-white">
                      <AnimatedCounter value={getCampaignDisplayAmountMinor(spotlight)} format="currency_minor" />
                      {spotlight.goal_amount_minor ? (
                        <span className="font-normal text-slate-400"> de {formatMinorBRL(spotlight.goal_amount_minor)}</span>
                      ) : null}
                    </span>
                    <span className="font-mono-num">
                      <AnimatedCounter value={getCampaignDisplaySupportersCount(spotlight)} /> apoios
                    </span>
                  </div>
                </div>
                <span
                  className="inline-flex items-center gap-1.5 text-xs font-bold mt-2 group-hover:gap-2.5 transition-all"
                  style={{ color: '#F2D48A' }}
                >
                  Conhecer a campanha <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>

            <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {(featuredRest.length ? featuredRest : recentCampaigns.slice(1, 3)).map((c) => (
                <CampaignCard key={c.id} campaign={c} brandSlug={brandSlug} isPreviewHost={isPreviewHost} />
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentCampaigns.slice(0, 3).map((c) => (
              <CampaignCard key={c.id} campaign={c} brandSlug={brandSlug} isPreviewHost={isPreviewHost} />
            ))}
          </div>
        )}
      </section>

      {/* 4. RECENT CAMPAIGNS */}
      {recentCampaigns.length > 3 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-7">
          <div className="space-y-1">
            <div className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--particle-blue)' }}>
              Atualizadas Recentemente
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">Campanhas recentes</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentCampaigns.slice(0, 6).map((c) => (
              <CampaignCard key={`rec-${c.id}`} campaign={c} brandSlug={brandSlug} isPreviewHost={isPreviewHost} />
            ))}
          </div>
        </section>
      )}

      {/* 5. DISCOVERY GALLERY — Grid Motion + Dome Gallery */}
      <section className="py-16 border-y" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-obsidian)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-14">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
              Galeria Imersiva
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Comunidades e projetos em movimento
            </h2>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Explore iniciativas vivas com marquee contínuo, domo 3D interativo e suporte completo a toque, rato e teclado.
            </p>
          </div>

          <GridMotion items={gridItems} brandSlug={brandSlug} />

          <div className="pt-4">
            <DomeGallery items={domeItems} />
          </div>
        </div>
      </section>

      {/* 6. ORGANIZATIONS & COMMUNITIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-10">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
            <Compass className="w-4 h-4" /> Feito para cada forma de comunidade
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
            Igrejas, associações, comunidades privadas, instituições e famílias
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Gerencie múltiplas campanhas temporárias ou permanentes, comunidades abertas ou espaços privados, equipas
            com permissões isoladas e prestação de contas transparente sob um único painel institucional.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {segments.map((seg) => {
            const Icon = seg.icon;
            return (
              <div key={seg.label} className="p-4 rounded-2xl agora-surface agora-card-hover space-y-2.5">
                <Icon className="w-5 h-5" style={{ color: 'var(--accent)' }} />
                <div className="font-display font-bold text-sm">{seg.label}</div>
                <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  {seg.desc}
                </p>
              </div>
            );
          })}
        </div>

        {orgs.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {orgs.map((o: any) => (
              <Link
                key={o.id}
                href={withBrand(`/organizacoes/${o.slug}`)}
                className="agora-card-hover block p-5 rounded-2xl agora-surface agora-focus space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-mono-num uppercase px-2 py-0.5 rounded agora-elevated" style={{ color: 'var(--accent)' }}>
                    {o.org_type}
                  </span>
                  <span className="text-[11px] font-mono-num" style={{ color: 'var(--text-muted)' }}>
                    {o.public_campaign_count} campanhas
                  </span>
                </div>
                <div className="font-display font-bold text-sm">{o.name}</div>
                <p className="text-xs line-clamp-2" style={{ color: 'var(--text-muted)' }}>{o.description}</p>
              </Link>
            ))}
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <Link href={withBrand('/organizacoes')} className="agora-btn-primary px-5 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5">
            <Building2 className="w-4 h-4" /> Ver organizações
          </Link>
          <Link href={withBrand('/comunidades')} className="px-5 py-2.5 rounded-xl agora-surface text-xs font-semibold inline-flex items-center gap-1.5 agora-focus">
            <Users className="w-4 h-4" /> Explorar comunidades
          </Link>
        </div>
      </section>

      {/* 7. HOW IT WORKS — 4-step journey */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="rounded-[28px] p-7 sm:p-10 agora-surface space-y-8">
          <div className="space-y-1">
            <div className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
              Como Funciona
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold">Do propósito à entrega em quatro passos</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {howItWorks.map((step, i) => {
              const Icon = step.icon;
              return (
                <div key={step.n} className="relative p-5 rounded-2xl agora-elevated space-y-3 overflow-hidden">
                  <span className="absolute -top-2 -right-1 font-display font-black text-6xl opacity-[0.07] select-none" aria-hidden="true">
                    {step.n}
                  </span>
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{ background: 'var(--badge-bg)', border: '1px solid var(--border-strong)' }}
                  >
                    <Icon className="w-5 h-5" style={{ color: 'var(--badge-text)' }} />
                  </div>
                  <div className="space-y-1.5">
                    <div className="font-display font-bold text-sm">{step.title}</div>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>{step.desc}</p>
                  </div>
                  {i < howItWorks.length - 1 && (
                    <ArrowRight
                      className="hidden lg:block absolute top-1/2 -right-3.5 w-4 h-4 z-10"
                      style={{ color: 'var(--accent)' }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. TRANSPARENCY & TRUST */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="rounded-[28px] p-7 sm:p-10 agora-surface space-y-7">
          <div className="space-y-1">
            <div className="text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--particle-blue)' }}>
              Transparência & Confiança
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold">Prestação de contas clara em cada etapa</h2>
            <p className="text-sm max-w-2xl" style={{ color: 'var(--text-muted)' }}>
              Infraestrutura AtlasCore com pagamentos seguros via PIX processados pela PagarPiX — confirmação automática, recibo transparente e acompanhamento público de cada causa.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
            {[
              { icon: QrCode, title: 'Confirmação Automática via PIX', desc: 'Cada contribuição só soma ao progresso após confirmação automática do pagamento.' },
              { icon: Lock, title: 'Privacidade Estrita', desc: 'Campanhas privadas nunca surgem em pesquisa pública ou motores de busca.' },
              { icon: CheckCircle2, title: 'Auditoria de Edições', desc: 'Alterações materiais após a 1.ª contribuição passam por revisão editorial e registo.' },
              { icon: Layers, title: 'Gestão Institucional', desc: 'Equipas, convites e permissões organizadas por comunidade ou instituição.' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="p-4 rounded-2xl agora-elevated space-y-1.5">
                  <Icon className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                  <div className="font-display font-bold text-sm">{item.title}</div>
                  <p className="leading-relaxed" style={{ color: 'var(--text-muted)' }}>{item.desc}</p>
                </div>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            {['PAGAMENTO SEGURO VIA PIX', 'CONFIRMAÇÃO AUTOMÁTICA', 'TRANSPARÊNCIA ABERTA', 'APP INSTALÁVEL'].map((chip) => (
              <span
                key={chip}
                className="text-[10px] font-mono-num px-2.5 py-1 rounded-lg agora-elevated"
                style={{ color: 'var(--text-muted)' }}
              >
                {chip}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 9. AI ASSISTANT + FINAL CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-10">
        <div
          className="rounded-[28px] p-8 sm:p-12 border relative overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
          style={{
            borderColor: 'var(--border-strong)',
            background:
              brandSlug === 'agora'
                ? 'linear-gradient(135deg, #0A1529 0%, #111D30 60%, #1A2438 100%)'
                : 'linear-gradient(135deg, #0F4C5C 0%, #146C78 100%)',
          }}
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{ background: 'radial-gradient(45% 60% at 88% 20%, rgba(84,135,255,0.14), transparent 65%)' }}
          />
          <div className="lg:col-span-8 space-y-4 relative">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-amber-300">
              <Wand2 className="w-4 h-4" /> Assistente IA Editorial & Kit WhatsApp
            </div>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-white leading-tight">
              Pronto para mobilizar a sua comunidade hoje?
            </h2>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl">
              Envie notas, transcrição de áudio ou descrições de fotos. A IA organiza os factos sem inventar provas nem
              diagnósticos e gera o seu kit de divulgação completo para revisão humana.
            </p>
            <p className="text-[11px] font-mono-num text-slate-400">
              Pagamento seguro via PIX com confirmação automática e prestação de contas aberta.
            </p>
          </div>
          <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3 relative">
            <BorderGlow radiusClass="rounded-xl">
              <Link
                href={withBrand('/criar-campanha')}
                className="agora-btn-primary agora-sheen px-6 py-4 rounded-[10px] font-display font-bold text-sm inline-flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4" /> Criar campanha agora
              </Link>
            </BorderGlow>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
