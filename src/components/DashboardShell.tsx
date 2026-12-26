'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Building2, Compass, Heart, Megaphone, Shield, Sparkles } from 'lucide-react';
import { BrandSlug } from '@/lib/brand';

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

  const navItems = [
    { href: '/painel/contribuinte', label: 'Contribuinte', short: 'Apoios', icon: Heart },
    { href: '/painel/promotor', label: 'Promotor', short: 'Promotor', icon: Megaphone },
    { href: '/painel/organizacao', label: 'Organizações', short: 'Orgs', icon: Building2 },
    { href: '/criar-campanha', label: 'Assistente IA', short: 'IA', icon: Sparkles },
    { href: '/painel/admin', label: 'AGORA Admin', short: 'Admin', icon: Shield },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pb-24 lg:pb-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Modern Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-24">
          <div className="rounded-3xl p-4 agora-surface space-y-4">
            <div className="flex items-center gap-3 px-2 py-2 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
              <img src="/brand/agora-emblem.png" alt="AGORA" className="w-8 h-8 object-contain" />
              <div className="min-w-0">
                <div className="font-display font-bold text-sm truncate">Área Autenticada</div>
                <div className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                  {brandSlug === 'agora' ? 'Agora.Charity' : 'Ajudar.Charity'}
                </div>
              </div>
            </div>

            <nav className="space-y-1" aria-label="Menu da área autenticada">
              {navItems.map((item) => {
                const active = pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={withBrand(item.href)}
                    className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors"
                    style={
                      active
                        ? { background: 'var(--accent)', color: 'var(--accent-ink)' }
                        : { color: 'var(--text-secondary)' }
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
              <Link
                href={withBrand('/explorar')}
                className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-medium hover:opacity-80"
                style={{ color: 'var(--text-muted)' }}
              >
                <Compass className="w-4 h-4" /> Voltar à plataforma pública
              </Link>
            </div>
          </div>
        </aside>

        {/* Main Dashboard Workspace */}
        <div className="lg:col-span-9 min-w-0">{children}</div>
      </div>

      {/* Mobile PWA Bottom Navigation */}
      <nav
        aria-label="Navegação inferior PWA"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t backdrop-blur-lg px-2 py-1.5"
        style={{
          background: brandSlug === 'agora' ? 'rgba(5,13,28,0.95)' : 'rgba(255,255,255,0.95)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="grid grid-cols-5 gap-1 max-w-md mx-auto">
          {navItems.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={withBrand(item.href)}
                className="flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-semibold gap-0.5 transition-colors"
                style={
                  active
                    ? { color: 'var(--accent)', background: 'var(--badge-bg)' }
                    : { color: 'var(--text-muted)' }
                }
              >
                <Icon className="w-4 h-4" />
                <span className="truncate">{item.short}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
