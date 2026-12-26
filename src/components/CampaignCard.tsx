import Link from 'next/link';
import { BadgeCheck, CalendarClock, Infinity as InfinityIcon, MapPin } from 'lucide-react';
import type { CampaignSummary } from '@/lib/api';
import { BrandSlug, calcProgressPercent, formatMinorBRL, getCampaignVisualGradient } from '@/lib/brand';
import { AnimatedCounter, CampaignCountdown } from './bits/Counter';
import { PixelCard } from './bits/PixelCard';

export function CampaignCard({
  campaign,
  brandSlug,
  isPreviewHost,
}: {
  campaign: CampaignSummary & { ends_at?: string | null };
  brandSlug: BrandSlug;
  isPreviewHost?: boolean;
}) {
  const pct = calcProgressPercent(campaign.confirmed_amount_minor, campaign.goal_amount_minor);
  const href = `/campanhas/${campaign.slug}${isPreviewHost ? `?brand=${brandSlug}` : ''}`;

  return (
    <PixelCard variant={brandSlug === 'ajudar' ? 'emerald' : 'gold'} className="h-full">
      <Link href={href} className="group flex flex-col h-full">
        {/* Visual Header Band */}
        <div
          className="h-36 p-5 flex flex-col justify-between relative overflow-hidden"
          style={{ background: getCampaignVisualGradient(campaign.category, brandSlug) }}
        >
          <div className="flex items-center justify-between gap-2 z-10">
            <span
              className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full"
              style={{
                background: brandSlug === 'agora' ? 'rgba(201,155,66,0.22)' : 'rgba(16,185,129,0.28)',
                color: brandSlug === 'agora' ? '#F2D48A' : '#A7F3D0',
              }}
            >
              {campaign.category}
            </span>
            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-black/35 text-white/90 inline-flex items-center gap-1">
              {campaign.campaign_type === 'permanent' ? (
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

          <div className="flex items-center gap-1.5 text-xs text-white/90 z-10">
            <BadgeCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="truncate font-medium">{campaign.organization_name}</span>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              {campaign.is_demo && (
                <span className="text-[10px] font-mono-num uppercase px-1.5 py-0.5 rounded agora-elevated" style={{ color: 'var(--text-muted)' }}>
                  DEMO SANDBOX
                </span>
              )}
              {campaign.published_brands?.length > 1 && (
                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded" style={{ background: 'var(--badge-bg)', color: 'var(--badge-text)' }}>
                  Multi-brand
                </span>
              )}
            </div>
            <h3 className="font-display font-bold text-base leading-snug group-hover:underline decoration-2 underline-offset-4">
              {campaign.title}
            </h3>
            <p className="text-xs line-clamp-2 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              {campaign.subtitle}
            </p>
          </div>

          <div className="space-y-2.5 pt-2.5 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            {/* Real Countdown ONLY if temporary with real ends_at */}
            <CampaignCountdown endsAt={campaign.ends_at} campaignType={campaign.campaign_type} compact />

            {/* Confirmed-Only Progress Bar */}
            <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: 'var(--bg-elevated)' }}>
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

            <div className="flex items-baseline justify-between gap-2">
              <div>
                <div className="font-bold text-sm">
                  <AnimatedCounter value={campaign.confirmed_amount_minor} format="currency_minor" />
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
                      <AnimatedCounter value={campaign.confirmed_count} /> apoios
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
          </div>
        </div>
      </Link>
    </PixelCard>
  );
}
