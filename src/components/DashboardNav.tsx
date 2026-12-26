'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Building2, Heart, Megaphone, Shield } from 'lucide-react';
import { BrandSlug } from '@/lib/brand';

export function DashboardNav({ brandSlug, isPreviewHost }: { brandSlug: BrandSlug; isPreviewHost: boolean }) {
  const pathname = usePathname();
  const withBrand = (href: string) => (isPreviewHost ? `${href}?brand=${brandSlug}` : href);

  const items = [
    { href: '/painel/contribuinte', label: 'Contribuinte', icon: Heart },
    { href: '/painel/promotor', label: 'Promotor', icon: Megaphone },
    { href: '/painel/organizacao', label: 'Organizações', icon: Building2 },
    { href: '/painel/admin', label: 'AGORA Admin', icon: Shield },
  ];

  return (
    <div className="flex flex-wrap gap-2 pb-6 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
      {items.map((item) => {
        const active = pathname === item.href;
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={withBrand(item.href)}
            className="px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-colors"
            style={
              active
                ? { background: 'var(--accent)', color: 'var(--accent-ink)' }
                : { background: 'var(--bg-surface)', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)' }
            }
          >
            <Icon className="w-4 h-4" />
            {item.label}
          </Link>
        );
      })}
    </div>
  );
}
