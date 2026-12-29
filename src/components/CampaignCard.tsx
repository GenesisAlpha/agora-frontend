import Link from 'next/link';
import { BadgeCheck, CalendarClock, Infinity as InfinityIcon, MapPin } from 'lucide-react';
import {
  getCampaignDisplayAmountMinor,
  getCampaignDisplaySupportersCount,
  getCampaignDurationType,
  isIllustrativeCampaign,
  resolveMediaUrl,
  type CampaignSummary,
} from '@/lib/api';
import { BrandSlug, calcProgressPercent, formatMinorBRL, getCampaignVisualGradient } from '@/lib/brand';
import { AnimatedCounter, CampaignCountdown } from './bits/Counter';

export function CampaignCard({
  campaign,
  brandSlug,
  isPreviewHost,
  priority,
}: {
  campaign: CampaignSummary & { ends_at?: string | null };
  brandSlug: BrandSlug;
  isPreviewHost?: boolean;
  priority?: boolean;
}) {
  const illustrative = isIllustrativeCampaign(campaign);
  const displayAmountMinor = getCampaignDisplayAmountMinor(campaign);
  const displaySupporters = getCampaignDisplaySupportersCount(campaign);
  const durationType = getCampaignDurationType(campaign);
  const pct = calcProgressPercent(displayAmountMinor, campaign.goal_amount_minor);
  const href =
    campaign.slug === 'micaela' && brandSlug === 'ajudar'
      ? `/micaela${isPreviewHost ? `?brand=${brandSlug}` : ''}`
      : `/campanhas/${campaign.slug}${isPreviewHost ? `?brand=${brandSlug}` : ''}`;
  const coverUrl = resolveMediaUrl(campaign.cover_image_url);
  const hasImage = Boolean(coverUrl);

  return (
    <Link
      href={href}
      className="group relative flex flex-col h-full rounded-2xl overflow-hidden border agora-card-hover agora-focus agora-media"
      style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-surface)' }}
    >
      {/* ── Photographic editorial header ── */}
      <div className="relative h-44 sm:h-48 shrink-0 overflow-hidden">
        {hasImage ? (
          <img
            src={coverUrl || undefined}
            alt=""
            referrerPolicy="no-referrer"
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <div className="absolute inset-0" style={{ background: getCampaignVisualGradient(campaign.category, brandSlug) }} />
        )}

        {/* Cinematic depth overlay */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(192deg, rgba(5,13,28,0) 30%, rgba(5,13,28,0.32) 62%, rgba(5,13,28,0.85) 100%)',
          }}
        />

        {/* Chips row */}
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2 z-10">
          <span
            className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full backdrop-blur-md"
            style={{
              background: brandSlug === 'agora' ? 'rgba(5,13,28,0.55)' : 'rgba(13,43,52,0.55)',
              color: '#F2D48A',
              border: '1px solid rgba(242,212,138,0.35)',
            }}
          >
            {campaign.category}
          </span>
          <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-black/45 text-white/90 inline-flex items-center gap-1 backdrop-blur-md">
            {durationType === 'permanent' ? (
              <>
                <InfinityIcon className="w-3 h-3" /> Permanente
              </>
            ) : (
              <>
                <CalendarClock className="w-3 h-3" /> Temporária
              </>
            )}
          </span>
        </div>

        {/* Organizer & illustrative indicator */}
        <div className="absolute bottom-3 left-3 right-3 z-10 flex items-center justify-between gap-2 text-[11px] text-white/90">
          {illustrative ? (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-black/55 text-white/85 backdrop-blur-md">
              Apresentação
            </span>
          ) : (
            <span />
          )}
          <div className="hidden sm:flex items-center gap-1">
            <BadgeCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="max-w-[140px] truncate font-medium">{campaign.organization_name}</span>
          </div>
        </div>
      </div>

      {/* ── Body ── */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          <h3 className="font-display font-bold text-[17px] leading-snug group-hover:underline decoration-2 underline-offset-4 decoration-[var(--accent)]">
            {campaign.title}
          </h3>
          <p className="text-xs line-clamp-2 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            {campaign.subtitle}
          </p>
        </div>

        <div className="space-y-2.5 pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
          <CampaignCountdown endsAt={campaign.ends_at} campaignType={durationType} compact />

          <div
            className="w-full h-1.5 rounded-full overflow-hidden relative"
            style={{ background: 'var(--bg-elevated)' }}
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Progresso: ${pct}%`}
          >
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

          <div className="flex items-end justify-between gap-2">
            <div>
              <div className="font-bold text-sm">
                <AnimatedCounter value={displayAmountMinor} format="currency_minor" />
              </div>
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {campaign.goal_amount_minor
                  ? `de ${formatMinorBRL(campaign.goal_amount_minor)}`
                  : 'iniciativa permanente'}
              </div>
            </div>
            <div className="text-right">
              <div className="font-bold text-xs" style={{ color: 'var(--accent)' }}>
                {campaign.goal_amount_minor ? (
                  <AnimatedCounter value={pct} format="percent" />
                ) : (
                  <span>
                    <AnimatedCounter value={displaySupporters} /> apoios
                  </span>
                )}
              </div>
              {campaign.location && (
                <div className="text-[11px] inline-flex items-center gap-0.5" style={{ color: 'var(--text-muted)' }}>
                  <MapPin className="w-3 h-3" /> {campaign.location}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px]">
            <span className="inline-flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
              <BadgeCheck className="w-3 h-3 text-emerald-400" />
              <span className="sm:hidden truncate max-w-[120px]">{campaign.organization_name}</span>
              <span className="hidden sm:inline">
                <AnimatedCounter value={displaySupporters} /> apoios
              </span>
            </span>
            <span
              className="font-bold inline-flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ color: 'var(--accent)' }}
            >
              Apoiar
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
