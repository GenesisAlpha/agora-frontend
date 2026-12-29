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
  Moon,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { apiFetchClient, getStoredToken, setStoredToken } from '@/lib/api';
import { BRAND_CONFIG, BrandSlug } from '@/lib/brand';
import { BorderGlow } from './bits/BorderGlow';
import { TrackingProvider } from './TrackingProvider';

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
  const [theme, setTheme] = useState<'dark' | 'light'>(brandSlug === 'ajudar' ? 'light' : 'dark');
  const [user, setUser] = useState<{ displayName: string; email: string; platformRole: string } | null>(null);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => undefined);
    }
    setMenuOpen(false);
    if (brandSlug === 'agora') {
      const saved = window.localStorage.getItem('agora_theme');
      if (saved === 'light' || saved === 'dark') setTheme(saved);
      else setTheme('dark');
    } else {
      setTheme('light');
    }
    if (getStoredToken()) {
      apiFetchClient<{ user: any }>('/api/v1/auth/me', {}, brandSlug).then((res) => {
        if (res.ok && res.data?.user) setUser(res.data.user);
      });
    }
  }, [brandSlug, pathname]);

  const withBrand = (href: string) =>
    isPreviewHost ? `${href}${href.includes('?') ? '&' : '?'}brand=${brandSlug}` : href;

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    window.localStorage.setItem('agora_theme', next);
  }

  async function handleLogout() {
    await apiFetchClient('/api/v1/auth/logout', { method: 'POST' }, brandSlug);
    setStoredToken(null);
    setUser(null);
    router.push(withBrand('/'));
  }

  return (
    <div
      data-brand={brandSlug}
      data-theme={theme}
      className="min-h-screen flex flex-col overflow-x-hidden"
      style={{ background: 'var(--bg-page)', color: 'var(--text-primary)' }}
    >
      {/* Top Institutional Notice Bar */}
      <div
        className="text-[11px] sm:text-xs py-1.5 px-4 text-center font-medium border-b"
        style={{
          background: brandSlug === 'agora' ? 'rgba(201,155,66,0.09)' : 'rgba(15,76,92,0.08)',
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-secondary)',
        }}
      >
        <span className="inline-flex items-center gap-1.5 flex-wrap justify-center">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
          <span>
            <strong>{brand.shortName} CHARITY</strong> · Pagamento seguro via PIX com confirmação automática
          </span>
        </span>
      </div>

      {/* Main Header */}
      <header
        className="sticky top-0 z-40 backdrop-blur-md border-b"
        style={{
          background:
            brandSlug === 'agora'
              ? theme === 'light'
                ? 'rgba(245,247,251,0.92)'
                : 'rgba(5,13,28,0.88)'
              : 'rgba(247,250,249,0.92)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 sm:h-[72px] flex items-center justify-between gap-2 sm:gap-4">
          <Link href={withBrand('/')} className="flex items-center gap-2 shrink-0 min-w-0" aria-label={brand.name}>
            {brandSlug === 'agora' ? (
              <img
                src="/brand/agora-logo-horizontal.png"
                alt="AGORA CHARITY"
                className="h-8 sm:h-10 w-auto object-contain select-none"
                style={theme === 'light' ? { filter: 'drop-shadow(0 1px 2px rgba(5,13,28,0.45))' } : undefined}
              />
            ) : (
              <div className="flex items-center shrink-0 py-1">
                <img
                  src="/brand/ajudar-logo-horizontal.png"
                  alt="AJUDAR CHARITY"
                  className="h-9 sm:h-11 w-auto max-w-[150px] sm:max-w-[200px] object-contain select-none shrink-0"
                />
              </div>
            )}
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-0.5 text-sm font-medium" aria-label="Navegação principal">
            <Link href={withBrand('/explorar')} className="px-2.5 py-2 rounded-lg hover:opacity-80 flex items-center gap-1.5 agora-focus whitespace-nowrap">
              <Compass className="w-4 h-4" /> Explorar
            </Link>
            <Link href={withBrand('/organizacoes')} className="px-2.5 py-2 rounded-lg hover:opacity-80 flex items-center gap-1.5 agora-focus whitespace-nowrap">
              <Users className="w-4 h-4" /> Organizações
            </Link>
            <Link href={withBrand('/comunidades')} className="px-2.5 py-2 rounded-lg hover:opacity-80 flex items-center gap-1.5 agora-focus whitespace-nowrap">
              <HeartHandshake className="w-4 h-4" /> Comunidades
            </Link>
          </nav>

          {/* Campaign search (xl+) */}
          <form action="/explorar" method="GET" role="search" className="hidden xl:block relative w-40 shrink-0">
            {isPreviewHost && <input type="hidden" name="brand" value={brandSlug} />}
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
            <input
              type="search"
              name="q"
              placeholder="Pesquisar..."
              aria-label="Pesquisar campanhas"
              className="w-full pl-9 pr-3 py-2 rounded-xl agora-surface text-xs outline-none agora-focus"
            />
          </form>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {brandSlug === 'agora' && (
              <button
                type="button"
                onClick={toggleTheme}
                className="p-2 rounded-xl agora-surface hover:opacity-80 cursor-pointer"
                aria-label={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
                title={theme === 'dark' ? 'Tema claro' : 'Tema escuro'}
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            )}

            {isPreviewHost && (
              <div
                className="hidden sm:flex items-center rounded-xl p-0.5 text-xs border"
                style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-surface)' }}
                title="Alternar pré-visualização multi-brand"
              >
                <Link
                  href={`${pathname}?brand=agora`}
                  className="px-2.5 py-1 rounded-lg font-semibold transition-colors"
                  style={
                    brandSlug === 'agora'
                      ? { background: '#C99B42', color: '#050D1C' }
                      : { color: 'var(--text-muted)' }
                  }
                >
                  Agora
                </Link>
                <Link
                  href={`${pathname}?brand=ajudar`}
                  className="px-2.5 py-1 rounded-lg font-semibold transition-colors"
                  style={
                    brandSlug === 'ajudar'
                      ? { background: '#0F4C5C', color: '#FFFFFF' }
                      : { color: 'var(--text-muted)' }
                  }
                >
                  Ajudar
                </Link>
              </div>
            )}

            <div className="hidden sm:inline-block">
              <BorderGlow radiusClass="rounded-xl">
                <Link
                  href={withBrand('/criar-campanha')}
                  className="agora-btn-primary agora-sheen px-3.5 py-2 rounded-[10px] text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" /> Criar campanha
                </Link>
              </BorderGlow>
            </div>

            {user ? (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  href={withBrand(user.platformRole === 'agora_admin' ? '/painel/admin' : '/painel/promotor')}
                  className="px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 agora-surface"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                  Painel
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
              <BorderGlow radiusClass="rounded-xl">
                <Link
                  href={withBrand('/entrar')}
                  className="agora-btn-primary px-3 sm:px-3.5 py-2 rounded-[10px] text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
                >
                  <LogIn className="w-3.5 h-3.5" /> Entrar
                </Link>
              </BorderGlow>
            )}

            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="lg:hidden p-2 rounded-xl agora-surface cursor-pointer"
              aria-label="Abrir menu"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

          {/* Mobile Menu */}
        {menuOpen && (
          <div className="lg:hidden px-4 pb-5 pt-3 border-t space-y-4 agora-reveal" style={{ borderColor: 'var(--border-subtle)', animationDuration: '400ms' }}>
            <div className="grid grid-cols-2 gap-2 text-sm font-medium">
              <Link onClick={() => setMenuOpen(false)} href={withBrand('/explorar')} className="p-3 rounded-xl agora-surface inline-flex items-center gap-2">
                <Compass className="w-4 h-4" style={{ color: 'var(--accent)' }} /> Explorar
              </Link>
              <Link onClick={() => setMenuOpen(false)} href={withBrand('/organizacoes')} className="p-3 rounded-xl agora-surface inline-flex items-center gap-2">
                <Users className="w-4 h-4" style={{ color: 'var(--accent)' }} /> Organizações
              </Link>
              <Link onClick={() => setMenuOpen(false)} href={withBrand('/comunidades')} className="p-3 rounded-xl agora-surface inline-flex items-center gap-2">
                <HeartHandshake className="w-4 h-4" style={{ color: 'var(--accent)' }} /> Comunidades
              </Link>
              <Link onClick={() => setMenuOpen(false)} href={withBrand('/criar-campanha')} className="p-3 rounded-xl agora-surface inline-flex items-center gap-2">
                <Sparkles className="w-4 h-4" style={{ color: 'var(--accent)' }} /> Criar com IA
              </Link>
            </div>

            <Link
              onClick={() => setMenuOpen(false)}
              href={withBrand('/criar-campanha')}
              className="block text-center agora-btn-primary py-3 rounded-xl text-xs font-bold"
            >
              <Plus className="w-3.5 h-3.5 inline mr-1" /> Criar campanha
            </Link>

            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-widest px-1" style={{ color: 'var(--text-muted)' }}>
                Área autenticada
              </div>
              <div className="grid grid-cols-4 gap-2 text-xs font-semibold">
                <Link onClick={() => setMenuOpen(false)} href={withBrand('/painel/contribuinte')} className="p-2.5 rounded-xl agora-surface text-center">
                  Contribuinte
                </Link>
                <Link onClick={() => setMenuOpen(false)} href={withBrand('/painel/promotor')} className="p-2.5 rounded-xl agora-surface text-center">
                  Promotor
                </Link>
                <Link onClick={() => setMenuOpen(false)} href={withBrand('/painel/organizacao')} className="p-2.5 rounded-xl agora-surface text-center">
                  Organização
                </Link>
                <Link onClick={() => setMenuOpen(false)} href={withBrand('/painel/admin')} className="p-2.5 rounded-xl agora-surface text-center">
                  AGORA Admin
                </Link>
              </div>
            </div>
            {isPreviewHost && (
              <div className="flex gap-2 pt-2">
                <Link
                  onClick={() => setMenuOpen(false)}
                  href={`${pathname}?brand=agora`}
                  className="flex-1 text-center py-2 rounded-lg text-xs font-bold"
                  style={{ background: '#050D1C', color: '#F2D48A', border: '1px solid #C99B42' }}
                >
                  Agora.Charity
                </Link>
                <Link
                  onClick={() => setMenuOpen(false)}
                  href={`${pathname}?brand=ajudar`}
                  className="flex-1 text-center py-2 rounded-lg text-xs font-bold"
                  style={{ background: '#0F4C5C', color: '#FFFFFF' }}
                >
                  Ajudar.Charity
                </Link>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>
      <TrackingProvider brandSlug={brandSlug} />

      {/* Institutional Footer */}
      <footer className="border-t mt-20 py-12" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-obsidian)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-12 gap-8 text-sm">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              {brandSlug === 'agora' ? (
                <img src="/brand/agora-emblem.png" alt="Símbolo AGORA" className="w-10 h-10 object-contain" />
              ) : (
                <img src="/brand/ajudar-logo-horizontal.png" alt="AJUDAR CHARITY" className="h-9 w-auto object-contain rounded-lg" />
              )}
              <div>
                <div className="font-display font-bold text-base">{brand.name}</div>
                <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  Plataforma AGORA · Ecossistema AtlasCore
                </div>
              </div>
            </div>
            <p className="text-xs leading-relaxed max-w-md" style={{ color: 'var(--text-muted)' }}>
              Plataforma solidária e comunitária para igrejas, associações, famílias e projetos sociais.
              Pagamentos seguros via PIX processados pela PagarPiX, com confirmação automática e prestação de contas pública.
            </p>
            <div className="flex flex-wrap gap-2 text-[11px] font-mono-num" style={{ color: 'var(--text-muted)' }}>
              <span className="px-2.5 py-1 rounded-lg agora-surface">PIX SEGURO</span>
              <span className="px-2.5 py-1 rounded-lg agora-surface">TRANSPARÊNCIA ABERTA</span>
              <span className="px-2.5 py-1 rounded-lg agora-surface">APP INSTALÁVEL</span>
            </div>
          </div>

          <div className="md:col-span-2 space-y-2.5">
            <div className="font-display font-semibold text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Explorar
            </div>
            <ul className="space-y-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
              <li><Link href={withBrand('/explorar')} className="hover:underline">Campanhas públicas</Link></li>
              <li><Link href={withBrand('/programas')} className="hover:underline">Programas Institucionais</Link></li>
              <li><Link href={withBrand('/impacto-digital')} className="hover:underline">AGORA Impacto Digital</Link></li>
              <li><Link href={withBrand('/organizacoes')} className="hover:underline">Organizações</Link></li>
              <li><Link href={withBrand('/comunidades')} className="hover:underline">Comunidades</Link></li>
              <li><Link href={withBrand('/criar-campanha')} className="hover:underline">Criar Campanha</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-2.5">
            <div className="font-display font-semibold text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Áreas
            </div>
            <ul className="space-y-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
              <li><Link href={withBrand('/painel/contribuinte')} className="hover:underline">Contribuinte</Link></li>
              <li><Link href={withBrand('/painel/biblioteca')} className="hover:underline">Biblioteca Digital</Link></li>
              <li><Link href={withBrand('/painel/promotor')} className="hover:underline">Promotor</Link></li>
              <li><Link href={withBrand('/painel/organizacao')} className="hover:underline">Organizações</Link></li>
              <li><Link href={withBrand('/painel/admin')} className="hover:underline">AGORA Admin</Link></li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <div className="font-display font-semibold text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Ecossistema & Marcas
            </div>
            <ul className="space-y-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
              <li><Link href="/?brand=agora" className="hover:underline">Agora.Charity (Institucional & Projetos)</Link></li>
              <li><Link href="/?brand=ajudar" className="hover:underline">Ajudar.Charity (Solidariedade & Causas)</Link></li>
              <li><span style={{ color: 'var(--text-muted)' }}>Pagamentos via PagarPiX</span></li>
              <li><span style={{ color: 'var(--text-muted)' }}>Identidade Atlas ID</span></li>
            </ul>
          </div>
        </div>

        <div
          className="max-w-7xl mx-auto px-4 sm:px-6 mt-10 pt-6 border-t text-xs flex flex-col sm:flex-row justify-between gap-2"
          style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
        >
          <span>© 2026 AGORA Platform · Agora.Charity & Ajudar.Charity · AtlasCore</span>
          <span>Transparência verificável · Pagamentos via PagarPiX</span>
        </div>
      </footer>
    </div>
  );
}
