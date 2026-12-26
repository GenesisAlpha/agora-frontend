'use client';

import Link from 'next/link';
import { useRef } from 'react';
import {
  BookOpen,
  Building2,
  Church,
  HeartHandshake,
  Lightbulb,
  Leaf,
  PawPrint,
  Sparkles,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { BrandSlug } from '@/lib/brand';

export interface BentoCategory {
  slug: string;
  label: string;
  description: string;
  image?: string | null;
}

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  comunidades: Users,
  igrejas: Church,
  familias: HeartHandshake,
  'protecao-animal': PawPrint,
  educacao: BookOpen,
  associacoes: Building2,
  crowdfunding: Lightbulb,
  projetos: Sparkles,
  'desporto-ambiente': Leaf,
};

/**
 * Category Bento — Magic-Bento-inspired photographic grid (AGORA-CREATIVE-002).
 * Each category is a distinct editorial tile with cover image, icon, depth
 * gradients and an "electric border" whose conic highlight rotates toward the
 * pointer. Fully static markup — no hydration cost beyond pointer tracking.
 */
export function CategoryBento({
  categories,
  brandSlug,
  isPreviewHost,
}: {
  categories: BentoCategory[];
  brandSlug: BrandSlug;
  isPreviewHost: boolean;
}) {
  const gridRef = useRef<HTMLDivElement>(null);

  const withBrand = (href: string) =>
    isPreviewHost ? `${href}${href.includes('?') ? '&' : '?'}brand=${brandSlug}` : href;

  const handlePointerMove = (e: React.PointerEvent) => {
    const grid = gridRef.current;
    if (!grid) return;
    const tiles = grid.querySelectorAll<HTMLElement>('[data-bento-tile]');
    tiles.forEach((tile) => {
      const rect = tile.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const angle = (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI + 90;
      tile.style.setProperty('--agora-electric-angle', `${angle}deg`);
    });
  };

  return (
    <div ref={gridRef} onPointerMove={handlePointerMove} className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 auto-rows-[minmax(150px,auto)]">
      {categories.map((cat, idx) => {
        const Icon = CATEGORY_ICONS[cat.slug] ?? Sparkles;
        const featured = idx === 0;
        return (
          <Link
            key={cat.slug}
            href={withBrand(`/explorar?category=${cat.slug}`)}
            data-bento-tile
            className={`agora-electric agora-media agora-focus group relative rounded-2xl overflow-hidden border ${
              featured ? 'col-span-2 row-span-2 min-h-[300px] lg:min-h-[340px]' : 'min-h-[150px]'
            }`}
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            {cat.image ? (
              <img
                src={cat.image}
                alt=""
                loading="lazy"
                decoding="async"
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <div className="absolute inset-0" style={{ background: 'var(--bg-elevated)' }} />
            )}

            {/* Depth gradients */}
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background: brandSlug === 'agora'
                  ? 'linear-gradient(195deg, rgba(5,13,28,0.14) 0%, rgba(5,13,28,0.42) 46%, rgba(5,13,28,0.9) 100%)'
                  : 'linear-gradient(195deg, rgba(247,250,249,0.1) 0%, rgba(13,43,52,0.42) 46%, rgba(13,43,52,0.88) 100%)',
              }}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
              style={{ background: 'radial-gradient(60% 60% at 50% 100%, rgba(201,155,66,0.22), transparent 70%)' }}
            />

            {/* Icon chip */}
            <span
              className="absolute top-4 left-4 w-9 h-9 rounded-xl flex items-center justify-center border backdrop-blur-md transition-transform duration-500 group-hover:-translate-y-0.5"
              style={{ background: 'rgba(5,13,28,0.55)', borderColor: 'rgba(242,212,138,0.35)' }}
            >
              <Icon className="w-4.5 h-4.5" style={{ color: '#F2D48A', width: 18, height: 18 }} />
            </span>

            {/* Copy */}
            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
              <div className="font-display font-bold text-base sm:text-lg text-white leading-tight drop-shadow">
                {cat.label}
              </div>
              <p
                className="text-[11px] sm:text-xs leading-relaxed mt-1 max-w-[30ch] transition-all duration-500"
                style={{ color: 'rgba(226,232,240,0.82)' }}
              >
                {cat.description}
              </p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
