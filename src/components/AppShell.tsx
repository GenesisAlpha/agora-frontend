'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  Compass,
  HeartHandshake,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { apiFetchClient, getStoredToken, setStoredToken } from '@/lib/api';
import { BRAND_CONFIG, BrandSlug } from '@/lib/brand';

export function AppShell({
  brandSlug,
  isPreviewHost,
  children,
}: {
  brandSlug: BrandSlug;
  isPreviewHost: boolean;
  children: React.ReactNode;
}) {
  const brand = BRAND_CONFIG[brandSlug];
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState<{ displayName: string; email: string; platformRole: string } | null>(null);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => undefined);
    }
    if (getStoredToken()) {
      apiFetchClient<{ user: any }>('/api/v1/auth/me', {}, brandSlug).then((res) => {
        if (res.ok && res.data?.user) setUser(res.data.user);
      });
    }
  }, [brandSlug, pathname]);

  const brandQuery = isPreviewHost ? `?brand=${brandSlug}` : '';
  const withBrand = (href: string) => (isPreviewHost ? `${href}${href.includes('?') ? '&' : '?'}brand=${brandSlug}` : href);

  async function handleLogout() {
    await apiFetchClient('/api/v1/auth/logout', { method: 'POST' }, brandSlug);
    setStoredToken(null);
    setUser(null);
    router.push(withBrand('/'));
  }

  return (
    <div data-brand={brandSlug} className="min-h-screen flex flex-col" style={{ background: 'var(--bg-page)', color: 'var(--text-primary)' }}>
      {/* Sandbox & Financial Gate Notice Bar */}
      <div
        className="text-xs py-1.5 px-4 text-center font-medium border-b"
        style={{
          background: brandSlug === 'agora' ? 'rgba(245,158,11,0.12)' : 'rgba(15,76,92,0.09)',
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-secondary)',
        }}
      >
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
          <span>
            <strong>AMBIENTE SANDBOX PAGARPIX</strong> · Pagamentos estritamente demonstrativos (sem fundos reais ·{' '}
            <code className="font-mono-num">REAL_OPS_ENABLED=false</code>)
          </span>
        </span>
      </div>

      {/* Main Header */}
      <header
        className="sticky top-0 z-40 backdrop-blur-md border-b"
        style={{
          background: brandSlug === 'agora' ? 'rgba(9,13,22,0.88)' : 'rgba(247,250,249,0.92)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href={withBrand('/')} className="flex items-center gap-2.5 shrink-0">
            <span
              className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-base shadow-sm"
              style={{ background: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              {brandSlug === 'agora' ? 'A' : '♥'}
            </span>
            <div>
              <div className="font-bold tracking-tight text-base leading-none">{brand.name}</div>
              <div className="text-[10px] tracking-widest uppercase mt-0.5" style={{ color: 'var(--text-muted)' }}>
                AtlasCore Ecosystem
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 text-sm font-medium" aria-label="Navegação principal">
            <Link href={withBrand('/explorar')} className="px-3 py-2 rounded-lg hover:opacity-80 flex items-center gap-1.5">
              <Compass className="w-4 h-4" /> Explorar
            </Link>
            <Link href={withBrand('/organizacoes')} className="px-3 py-2 rounded-lg hover:opacity-80 flex items-center gap-1.5">
              <Users className="w-4 h-4" /> Organizações
            </Link>
            <Link href={withBrand('/comunidades')} className="px-3 py-2 rounded-lg hover:opacity-80 flex items-center gap-1.5">
              <HeartHandshake className="w-4 h-4" /> Comunidades
            </Link>
            <Link href={withBrand('/criar-campanha')} className="px-3 py-2 rounded-lg hover:opacity-80 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" style={{ color: 'var(--accent)' }} /> Criar com IA
            </Link>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            {isPreviewHost && (
              <div
                className="hidden sm:flex items-center rounded-lg p-0.5 text-xs border"
                style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-surface)' }}
                title="Alternar pré-visualização multi-brand"
              >
                <Link
                  href={`${pathname}?brand=agora`}
                  className="px-2.5 py-1 rounded-md font-semibold transition-colors"
                  style={
                    brandSlug === 'agora'
                      ? { background: '#F59E0B', color: '#090D16' }
                      : { color: 'var(--text-muted)' }
                  }
                >
                  Agora.Charity
                </Link>
                <Link
                  href={`${pathname}?brand=ajudar`}
                  className="px-2.5 py-1 rounded-md font-semibold transition-colors"
                  style={
                    brandSlug === 'ajudar'
                      ? { background: '#0F4C5C', color: '#FFFFFF' }
                      : { color: 'var(--text-muted)' }
                  }
                >
                  Ajudar.Charity
                </Link>
              </div>
            )}

            {user ? (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  href={withBrand(user.platformRole === 'agora_admin' ? '/painel/admin' : '/painel/promotor')}
                  className="px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 agora-surface"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                  Painéis
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-xl agora-surface hover:opacity-80 cursor-pointer"
                  aria-label="Terminar sessão"
                  title={`Sair (${user.email})`}
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                href={withBrand('/entrar')}
                className="agora-btn-primary px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <LogIn className="w-3.5 h-3.5" /> Entrar
              </Link>
            )}

            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden p-2 rounded-xl agora-surface cursor-pointer"
              aria-label="Abrir menu"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden px-4 pb-4 pt-2 border-t space-y-2" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="grid grid-cols-2 gap-2 text-sm font-medium">
              <Link onClick={() => setMenuOpen(false)} href={withBrand('/explorar')} className="p-2.5 rounded-xl agora-surface">
                Explorar
              </Link>
              <Link onClick={() => setMenuOpen(false)} href={withBrand('/organizacoes')} className="p-2.5 rounded-xl agora-surface">
                Organizações
              </Link>
              <Link onClick={() => setMenuOpen(false)} href={withBrand('/comunidades')} className="p-2.5 rounded-xl agora-surface">
                Comunidades
              </Link>
              <Link onClick={() => setMenuOpen(false)} href={withBrand('/criar-campanha')} className="p-2.5 rounded-xl agora-surface">
                Criar com IA
              </Link>
              <Link onClick={() => setMenuOpen(false)} href={withBrand('/painel/contribuinte')} className="p-2.5 rounded-xl agora-surface">
                Contribuinte
              </Link>
              <Link onClick={() => setMenuOpen(false)} href={withBrand('/painel/promotor')} className="p-2.5 rounded-xl agora-surface">
                Promotor
              </Link>
              <Link onClick={() => setMenuOpen(false)} href={withBrand('/painel/organizacao')} className="p-2.5 rounded-xl agora-surface">
                Organização
              </Link>
              <Link onClick={() => setMenuOpen(false)} href={withBrand('/painel/admin')} className="p-2.5 rounded-xl agora-surface">
                AGORA Admin
              </Link>
            </div>
            {isPreviewHost && (
              <div className="flex gap-2 pt-2">
                <Link
                  onClick={() => setMenuOpen(false)}
                  href={`${pathname}?brand=agora`}
                  className="flex-1 text-center py-2 rounded-lg text-xs font-bold"
                  style={{ background: '#090D16', color: '#F59E0B', border: '1px solid #F59E0B' }}
                >
                  Ver Agora.Charity
                </Link>
                <Link
                  onClick={() => setMenuOpen(false)}
                  href={`${pathname}?brand=ajudar`}
                  className="flex-1 text-center py-2 rounded-lg text-xs font-bold"
                  style={{ background: '#0F4C5C', color: '#FFFFFF' }}
                >
                  Ver Ajudar.Charity
                </Link>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="border-t mt-16 py-10" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-surface)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-4 gap-8 text-sm">
          <div className="md:col-span-2 space-y-3">
            <div className="font-bold text-base">{brand.name} — Plataforma AGORA</div>
            <p className="text-xs leading-relaxed max-w-md" style={{ color: 'var(--text-muted)' }}>
              Plataforma multi-brand do ecossistema AtlasCore operando como cliente empresarial de referência PagarPiX
              em modo sandbox demonstrativo. Sem custódia, sem escrow e sem levantamentos reais nesta fase.
            </p>
            <div className="flex flex-wrap gap-2 text-[11px] font-mono-num" style={{ color: 'var(--text-muted)' }}>
              <span className="px-2 py-0.5 rounded agora-elevated">REAL_OPS_ENABLED=false</span>
              <span className="px-2 py-0.5 rounded agora-elevated">WITHDRAWALS=false</span>
              <span className="px-2 py-0.5 rounded agora-elevated">PWA READY</span>
            </div>
          </div>
          <div className="space-y-2">
            <div className="font-semibold text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Plataforma Pública
            </div>
            <ul className="space-y-1.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
              <li><Link href={withBrand('/explorar')}>Explorar campanhas</Link></li>
              <li><Link href={withBrand('/organizacoes')}>Organizações verificadas</Link></li>
              <li><Link href={withBrand('/comunidades')}>Comunidades públicas</Link></li>
              <li><Link href={withBrand('/criar-campanha')}>Criação assistida com IA</Link></li>
            </ul>
          </div>
          <div className="space-y-2">
            <div className="font-semibold text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Áreas & Dashboards
            </div>
            <ul className="space-y-1.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
              <li><Link href={withBrand('/painel/contribuinte')}>Área do Contribuinte</Link></li>
              <li><Link href={withBrand('/painel/promotor')}>Área do Promotor</Link></li>
              <li><Link href={withBrand('/painel/organizacao')}>Área de Organizações</Link></li>
              <li><Link href={withBrand('/painel/admin')}>AGORA Admin</Link></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-8 pt-6 border-t text-xs flex flex-col sm:flex-row justify-between gap-2" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
          <span>© 2026 AGORA Platform · Agora.Charity & Ajudar.Charity · AtlasCore</span>
          <span>PagarPiX Merchant Reference Integration · Sandbox</span>
        </div>
      </footer>
    </div>
  );
}
