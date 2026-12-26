'use client';

import React, { useRef, useState } from 'react';

interface BorderGlowProps {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
  glowColor?: string;
  secondaryColor?: string;
  radiusClass?: string;
}

/**
 * Native React adaptation of Solid Bits / React Bits Border Glow.
 * Adapted for AGORA CHARITY champagne gold (#C99B42 / #F2D48A) and titanium (#BFC5CB).
 */
export function BorderGlow({
  children,
  className = '',
  innerClassName = '',
  glowColor = '#F2D48A',
  secondaryColor = '#BFC5CB',
  radiusClass = 'rounded-xl',
}: BorderGlowProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 50, y: 50, active: false });

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setPos({ x, y, active: true });
  }

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setPos((p) => ({ ...p, active: false }))}
      className={`relative p-[1.5px] inline-block ${radiusClass} ${className}`}
      style={{
        background: pos.active
          ? `radial-gradient(140px circle at ${pos.x}% ${pos.y}%, ${glowColor}, #C99B42 42%, ${secondaryColor} 78%, rgba(191,197,203,0.18) 100%)`
          : `linear-gradient(135deg, rgba(242,212,138,0.68) 0%, rgba(201,155,66,0.42) 45%, rgba(191,197,203,0.35) 100%)`,
        boxShadow: pos.active
          ? '0 0 24px -4px rgba(201, 155, 66, 0.48), 0 0 12px -4px rgba(191, 197, 203, 0.35)'
          : '0 0 18px -8px rgba(201, 155, 66, 0.32)',
        transition: 'box-shadow 220ms ease',
      }}
    >
      <div className={`${radiusClass} w-full h-full ${innerClassName}`}>{children}</div>
    </div>
  );
}
