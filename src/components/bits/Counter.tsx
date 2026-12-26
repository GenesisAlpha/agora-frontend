'use client';

import { useEffect, useRef, useState } from 'react';

interface AnimatedCounterProps {
  value: number;
  format?: 'integer' | 'currency_minor' | 'percent';
  className?: string;
}

/**
 * Native React adaptation of Solid Bits / React Bits Counter.
 * Smoothly animates numbers when entering viewport, respecting prefers-reduced-motion.
 */
export function AnimatedCounter({ value, format = 'integer', className = '' }: AnimatedCounterProps) {
  const [display, setDisplay] = useState(value);
  const ref = useRef<HTMLSpanElement>(null);
  const animatedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const prefersReduced =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplay(value);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || animatedRef.current) return;
        animatedRef.current = true;
        const start = performance.now();
        const duration = 750;
        const from = 0;

        const tick = (now: number) => {
          const progress = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          setDisplay(Math.round(from + (value - from) * eased));
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [value]);

  let formatted: string;
  if (format === 'currency_minor') {
    formatted = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(display / 100);
  } else if (format === 'percent') {
    formatted = `${display}%`;
  } else {
    formatted = new Intl.NumberFormat('pt-BR').format(display);
  }

  return (
    <span ref={ref} className={`font-mono-num ${className}`}>
      {formatted}
    </span>
  );
}

/**
 * Real-date campaign countdown counter (days, hours, minutes, seconds).
 * NEVER renders artificial countdowns for permanent campaigns or campaigns without a real endsAt timestamp.
 */
export function CampaignCountdown({
  endsAt,
  campaignType,
  compact = false,
}: {
  endsAt?: string | null;
  campaignType: 'temporary' | 'permanent';
  compact?: boolean;
}) {
  const [remaining, setRemaining] = useState<{ d: number; h: number; m: number; s: number } | null>(null);

  useEffect(() => {
    if (campaignType !== 'temporary' || !endsAt) {
      setRemaining(null);
      return;
    }
    const targetMs = new Date(endsAt).getTime();
    if (!Number.isFinite(targetMs)) return;

    const update = () => {
      const diff = Math.max(0, targetMs - Date.now());
      const d = Math.floor(diff / 86_400_000);
      const h = Math.floor((diff % 86_400_000) / 3_600_000);
      const m = Math.floor((diff % 3_600_000) / 60_000);
      const s = Math.floor((diff % 60_000) / 1000);
      setRemaining({ d, h, m, s });
    };

    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [endsAt, campaignType]);

  if (campaignType === 'permanent' || !endsAt || !remaining) {
    return null;
  }

  const units = [
    { label: compact ? 'd' : 'Dias', val: remaining.d },
    { label: compact ? 'h' : 'Horas', val: remaining.h },
    { label: compact ? 'm' : 'Min', val: remaining.m },
    { label: compact ? 's' : 'Seg', val: remaining.s },
  ];

  if (compact) {
    return (
      <div className="inline-flex items-center gap-1 font-mono-num text-[11px]" style={{ color: 'var(--text-muted)' }}>
        {units.map((u) => (
          <span key={u.label} className="px-1.5 py-0.5 rounded agora-elevated">
            {String(u.val).padStart(2, '0')}
            {u.label}
          </span>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <div className="text-[11px] uppercase tracking-wider font-semibold" style={{ color: 'var(--text-muted)' }}>
        Tempo restante até o encerramento
      </div>
      <div className="grid grid-cols-4 gap-2 text-center">
        {units.map((u) => (
          <div key={u.label} className="p-2.5 rounded-xl agora-elevated">
            <div className="font-mono-num text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
              {String(u.val).padStart(2, '0')}
            </div>
            <div className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              {u.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
