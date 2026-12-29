'use client';

import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

export interface GalleryImage {
  src: string;
  alt: string;
}

/**
 * Immersive campaign gallery (AGORA-CREATIVE-002). Main editorial frame with
 * cross-fade switching, thumbnail strip, keyboard navigation and graceful
 * fade suppression under prefers-reduced-motion.
 */
export function CampaignGallery({ images, badge }: { images: GalleryImage[]; badge?: string }) {
  const [active, setActive] = useState(0);
  const prefersReduced =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!images.length) return null;
  const single = images.length === 1;

  const go = (dir: 1 | -1) => setActive((i) => (i + dir + images.length) % images.length);

  return (
    <section className="space-y-3" aria-label="Galeria da campanha">
      <div
        tabIndex={single ? -1 : 0}
        role="region"
        aria-roledescription="galeria"
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') go(-1);
          if (e.key === 'ArrowRight') go(1);
        }}
        className="relative rounded-3xl overflow-hidden border agora-focus aspect-[16/10] agora-media group"
        style={{ borderColor: 'var(--border-strong)' }}
      >
        {images.map((img, idx) => (
          <img
            key={`${img.src}-${idx}`}
            src={img.src}
            alt={img.alt || ''}
            referrerPolicy="no-referrer"
            loading={idx === 0 ? 'eager' : 'lazy'}
            fetchPriority={idx === 0 ? 'high' : 'auto'}
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover"
            style={{
              opacity: idx === active ? 1 : 0,
              transition: prefersReduced ? 'none' : 'opacity 620ms cubic-bezier(0.22,1,0.36,1)',
            }}
          />
        ))}

        {/* Depth footer */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-24 pointer-events-none"
          style={{ background: 'linear-gradient(180deg, transparent, rgba(5,13,28,0.7))' }}
        />

        {badge && (
          <span
            className="absolute top-4 left-4 text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full backdrop-blur-md z-10"
            style={{ background: 'rgba(5,13,28,0.55)', color: '#F2D48A', border: '1px solid rgba(242,212,138,0.4)' }}
          >
            {badge}
          </span>
        )}

        {!single && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Imagem anterior"
              className="absolute left-3 top-1/2 -translate-y-1/2 z-10 p-2 rounded-xl backdrop-blur-md opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity cursor-pointer"
              style={{ background: 'rgba(5,13,28,0.6)', color: '#F8FAFC', border: '1px solid rgba(191,197,203,0.25)' }}
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Próxima imagem"
              className="absolute right-3 top-1/2 -translate-y-1/2 z-10 p-2 rounded-xl backdrop-blur-md opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity cursor-pointer"
              style={{ background: 'rgba(5,13,28,0.6)', color: '#F8FAFC', border: '1px solid rgba(191,197,203,0.25)' }}
            >
              <ArrowRight className="w-4 h-4" />
            </button>
            <span className="absolute bottom-3 right-3 z-10 text-[11px] font-mono-num px-2 py-0.5 rounded-md backdrop-blur-md" style={{ background: 'rgba(5,13,28,0.6)', color: '#E2E8F0' }}>
              {String(active + 1).padStart(2, '0')}/{String(images.length).padStart(2, '0')}
            </span>
          </>
        )}
      </div>

      {!single && (
        <div className="grid gap-2.5" style={{ gridTemplateColumns: `repeat(${Math.min(images.length, 4)}, minmax(0, 1fr))` }}>
          {images.map((img, idx) => (
            <button
              key={`t-${img.src}-${idx}`}
              type="button"
              onClick={() => setActive(idx)}
              aria-label={`Ver imagem ${idx + 1}`}
              className="relative rounded-xl overflow-hidden aspect-[16/10] cursor-pointer agora-focus"
              style={{
                outline: idx === active ? '2px solid var(--accent)' : '1px solid var(--border-subtle)',
                outlineOffset: idx === active ? 1 : -1,
                opacity: idx === active ? 1 : 0.62,
              }}
            >
              <img src={img.src} alt="" referrerPolicy="no-referrer" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
