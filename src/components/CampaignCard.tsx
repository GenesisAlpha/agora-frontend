import Link from 'next/link';
import { BadgeCheck, CalendarClock, Infinity as InfinityIcon, MapPin } from 'lucide-react';
import type { CampaignSummary } from '@/lib/api';
import { BrandSlug, calcProgressPercent, formatMinorBRL } from '@/lib/brand';

export function CampaignCard({
  campaign,
  brandSlug,
  isPreviewHost,
}: {
  campaign: CampaignSummary;
  brandSlug: BrandSlug;
  isPreviewHost?: boolean;
}) {
  const pct = calcProgressPercent(campaign.confirmed_amount_minor, campaign.goal_amount_minor);
  const href = `/campanhas/${campaign.slug}${isPreviewHost ? `?brand=${brandSlug}` : ''}`;

  return (
    <Link
      href={href}
      className="group block rounded-2xl overflow-hidden agora-surface agora-card-hover flex flex-col h-full"
    >
      {/* Editorial Header Band */}
      <div
        className="h-36 p-5 flex flex-col justify-between relative overflow-hidden"
        style={{
          background:
            brandSlug === 'agora'
              ? 'linear-gradient(135deg, #101A2E 0%, #1D2C4D 100%)'
              : 'linear-gradient(135deg, #0F4C5C 0%, #146C78 100%)',
        }}
      >
        <div className="flex items-center justify-between gap-2 z-10">
          <span
            className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full"
            style={{
              background: brandSlug === 'agora' ? 'rgba(245,158,11,0.22)' : 'rgba(16,185,129,0.28)',
              color: brandSlug === 'agora' ? '#FBBF24' : '#A7F3D0',
            }}
          >
            {campaign.category}
          </span>
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-black/30 text-white/90 inline-flex items-center gap-1">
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
          <h3 className="font-bold text-base leading-snug group-hover:underline decoration-2 underline-offset-4">
            {campaign.title}
          </h3>
          <p className="text-xs line-clamp-2 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            {campaign.subtitle}
          </p>
        </div>

        <div className="space-y-2.5 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
          {/* Confirmed-Only Progress Bar */}
          <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: 'var(--bg-elevated)' }}>
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${pct}%`,
                background: brandSlug === 'agora' ? '#F59E0B' : '#10B981',
              }}
            />
          </div>

          <div className="flex items-baseline justify-between gap-2">
            <div>
              <div className="font-mono-num font-bold text-sm">
                {formatMinorBRL(campaign.confirmed_amount_minor)}
              </div>
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {campaign.goal_amount_minor
                  ? `confirmados de ${formatMinorBRL(campaign.goal_amount_minor)}`
                  : 'iniciativa de apoio contínuo'}
              </div>
            </div>
            <div className="text-right">
              <div className="font-mono-num font-bold text-xs" style={{ color: 'var(--accent)' }}>
                {campaign.goal_amount_minor ? `${pct}%` : `${campaign.confirmed_count} apoios`}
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
  );
}
