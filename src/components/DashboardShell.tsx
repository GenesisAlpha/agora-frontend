'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, Building2, Compass, Heart, Megaphone, Shield, Sparkles, type LucideIcon } from 'lucide-react';
import { BrandSlug } from '@/lib/brand';

interface NavItem {
  href: string;
  label: string;
  short: string;
  icon: LucideIcon;
}

/**
 * DashboardShell v2 (AGORA-CREATIVE-002) — premium SaaS shell: refined fixed
 * sidebar with active gold indicator, labeled sections, PWA bottom navigation
 * with safe-area support and subtle, functional motion only.
 */
export function DashboardShell({
  brandSlug,
  isPreviewHost,
  children,
}: {
  brandSlug: BrandSlug;
  isPreviewHost: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const withBrand = (href: string) => (isPreviewHost ? `${href}?brand=${brandSlug}` : href);

  const navItems: NavItem[] = [
    { href: '/painel/contribuinte', label: 'Contribuinte', short: 'Apoios', icon: Heart },
    { href: '/painel/biblioteca', label: 'Biblioteca Digital', short: 'Biblio', icon: BookOpen },
    { href: '/painel/promotor', label: 'Promotor', short: 'Promotor', icon: Megaphone },
    { href: '/painel/organizacao', label: 'Organizações', short: 'Orgs', icon: Building2 },
    { href: '/criar-campanha', label: 'Criar Campanha', short: 'Criar', icon: Sparkles },
    { href: '/painel/admin', label: 'AGORA Admin', short: 'Admin', icon: Shield },
  ];

  const renderSidebarItem = (item: NavItem) => {
    const active = pathname === item.href;
    const Icon = item.icon;
    return (
      <Link
        key={item.href}
        href={withBrand(item.href)}
        aria-current={active ? 'page' : undefined}
        className="group relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors agora-focus"
        style={
          active
            ? { background: 'var(--badge-bg)', color: 'var(--badge-text)' }
            : { color: 'var(--text-secondary)' }
        }
      >
        {active && (
          <span
            aria-hidden="true"
            className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 rounded-full"
            style={{ background: 'linear-gradient(180deg, #F2D48A, #C99B42)' }}
          />
        )}
        <Icon
          className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110"
          style={active ? { color: 'var(--accent)' } : undefined}
        />
        <span>{item.label}</span>
      </Link>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pb-28 lg:pb-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Desktop sidebar */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-24">
          <div className="rounded-3xl p-4 agora-surface space-y-5 shadow-xl">
            <div className="flex items-center gap-3 px-2 py-2 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
              <span
                className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 overflow-hidden"
                style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-strong)' }}
              >
                <img
                  src={brandSlug === 'agora' ? '/brand/agora-emblem.png' : '/brand/ajudar-logo-horizontal.png'}
                  alt={brandSlug === 'agora' ? 'AGORA' : 'AJUDAR'}
                  className="w-7 h-7 object-contain"
                />
              </span>
              <div className="min-w-0">
                <div className="font-display font-bold text-sm truncate">A sua área</div>
                <div className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                  {brandSlug === 'agora' ? 'Agora.Charity' : 'Ajudar.Charity'}
                </div>
              </div>
            </div>

            <nav className="space-y-1" aria-label="Menu da área autenticada">
              {navItems.map(renderSidebarItem)}
            </nav>

            <div className="pt-3 border-t space-y-1" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="px-3.5 pb-1 text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
                Plataforma
              </div>
              <Link
                href={withBrand('/explorar')}
                className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-medium hover:opacity-80 agora-focus"
                style={{ color: 'var(--text-muted)' }}
              >
                <Compass className="w-4 h-4" /> Voltar à plataforma pública
              </Link>
            </div>

            <div
              className="mx-1 p-2.5 rounded-xl text-[10px] font-mono-num leading-relaxed"
              style={{ background: 'var(--badge-bg)', color: 'var(--badge-text)' }}
            >
              PIX 15% (D+2/D+1) · Intl 20%/30%
            </div>
          </div>
        </aside>

        {/* Main dashboard workspace */}
        <div className="lg:col-span-9 min-w-0">{children}</div>
      </div>

      {/* Mobile PWA bottom navigation */}
      <nav
        aria-label="Navegação inferior PWA"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t backdrop-blur-lg px-2 pt-1"
        style={{
          background: brandSlug === 'agora' ? 'rgba(5,13,28,0.96)' : 'rgba(255,255,255,0.96)',
          borderColor: 'var(--border-subtle)',
          paddingBottom: 'max(env(safe-area-inset-bottom), 6px)',
        }}
      >
        <div className="grid grid-cols-6 gap-1 max-w-md mx-auto">
          {navItems.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={withBrand(item.href)}
                aria-current={active ? 'page' : undefined}
                className="flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-semibold gap-0.5 transition-colors agora-focus"
                style={
                  active
                    ? { color: 'var(--accent)', background: 'var(--badge-bg)' }
                    : { color: 'var(--text-muted)' }
                }
              >
                <Icon className="w-[18px] h-[18px]" />
                <span className="truncate">{item.short}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
