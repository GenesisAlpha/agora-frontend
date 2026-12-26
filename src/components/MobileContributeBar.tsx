'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Heart, Info } from 'lucide-react';

/**
 * Mobile sticky contribute bar (AGORA-CREATIVE-002). On < lg screens, a
 * sentinel at the top of the campaign page toggles a fixed bottom bar that
 * keeps the contribute action one thumb-tap away without hiding content.
 * The bar includes progress context and respects bottom safe-areas (PWA).
 */
export function MobileContributeBar({
  href,
  label,
  amountMinor,
  progressPercent,
  isDemo,
}: {
  href: string;
  label: string;
  amountMinor: number;
  progressPercent: number;
  isDemo?: boolean;
}) {
  const anchorRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const anchor = anchorRef.current;
    if (!anchor) return;
    const observer = new IntersectionObserver(
      (entries) => setVisible(!entries[0]?.isIntersecting),
      { rootMargin: '-72px 0px 0px 0px' }
    );
    observer.observe(anchor);
    return () => observer.disconnect();
  }, []);

  const formatted = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(amountMinor / 100);

  return (
    <>
      <div ref={anchorRef} aria-hidden="true" className="h-0 w-0" />
      <div
        className={`lg:hidden fixed bottom-0 inset-x-0 z-40 border-t backdrop-blur-lg transition-transform duration-500 ${
          visible ? 'translate-y-0' : 'translate-y-full'
        }`}
        style={{
          background: 'rgba(5,13,28,0.95)',
          borderColor: 'var(--border-strong)',
          paddingBottom: 'env(safe-area-inset-bottom)',
        }}
      >
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-mono-num flex items-baseline gap-2">
              <span className="font-bold text-sm text-white">{formatted}</span>
              {progressPercent > 0 && (
                <span className="text-amber-300 font-bold">{progressPercent}%</span>
              )}
            </div>
            <div className="mt-1.5 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(191,197,203,0.2)' }}>
              <div
                className="h-full rounded-full"
                style={{
                  width: `${Math.min(100, Math.max(2, progressPercent))}%`,
                  background: 'linear-gradient(90deg, #C99B42 0%, #F2D48A 100%)',
                }}
              />
            </div>
          </div>
          <Link
            href={href}
            className="agora-btn-primary shrink-0 px-5 py-3 rounded-xl font-display font-bold text-xs inline-flex items-center gap-2"
          >
            {isDemo ? <Info className="w-4 h-4" /> : <Heart className="w-4 h-4" />}
            {label}
          </Link>
        </div>
      </div>
    </>
  );
}
