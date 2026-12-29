'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { BookOpen, Clock, Download, Lock, RefreshCw, ShieldCheck, ShoppingBag } from 'lucide-react';
import { apiFetchClient, PUBLIC_API_URL } from '@/lib/api';
import { DashboardSkeleton } from './DashboardSkeleton';
import { BrandSlug } from '@/lib/brand';

function formatCurrency(minor: number, currency = 'BRL'): string {
  const cur = (currency || 'BRL').toUpperCase();
  const locale = cur === 'BRL' ? 'pt-BR' : cur === 'EUR' ? 'pt-PT' : 'en-US';
  return new Intl.NumberFormat(locale, { style: 'currency', currency: cur }).format(Number(minor || 0) / 100);
}

export function DigitalLibraryClient({ brandSlug, isPreviewHost }: { brandSlug: BrandSlug; isPreviewHost: boolean }) {
  const [entitlements, setEntitlements] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [authed, setAuthed] = useState(true);

  const withBrand = (href: string) =>
    isPreviewHost ? `${href}${href.includes('?') ? '&' : '?'}brand=${brandSlug}` : href;

  async function loadLibrary(isRefresh = false) {
    if (isRefresh) setRefreshing(true);
    const res = await apiFetchClient<any>('/api/v1/me/library', {}, brandSlug);
    if (res.status === 401) {
      setAuthed(false);
      setLoading(false);
      setRefreshing(false);
      return;
    }
    if (res.ok) {
      setEntitlements(res.data?.entitlements || res.data?.items || []);
      setOrders(res.data?.orders || []);
    }
    setLoading(false);
    setRefreshing(false);
  }

  useEffect(() => {
    loadLibrary();
  }, [brandSlug]);

  if (loading) return <DashboardSkeleton title="A carregar a sua Biblioteca Digital..." />;
  if (!authed) {
    return (
      <div className="p-8 rounded-3xl agora-surface text-center space-y-4">
        <Lock className="w-8 h-8 mx-auto" style={{ color: 'var(--accent)' }} />
        <div className="font-bold">Entre na sua conta para aceder à Biblioteca Digital</div>
        <Link href={withBrand('/entrar')} className="inline-block agora-btn-primary px-6 py-2.5 rounded-xl text-xs font-bold">
          Entrar
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <BookOpen className="w-6 h-6" style={{ color: 'var(--accent)' }} /> Biblioteca Digital
          </h1>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
            Os seus eBooks e conteúdos digitais adquiridos com links privados e temporários de download seguro.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={refreshing}
            onClick={() => loadLibrary(true)}
            className="px-3.5 py-2.5 rounded-xl agora-surface text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} /> Renovar links
          </button>
          <Link href={withBrand('/impacto-digital')} className="agora-btn-primary px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5">
            <ShoppingBag className="w-4 h-4" /> Explorar Impacto Digital
          </Link>
        </div>
      </div>

      {/* Active Entitlements */}
      <section className="p-6 rounded-3xl agora-surface space-y-4">
        <h2 className="font-bold text-base">Conteúdos Disponíveis ({entitlements.length})</h2>
        {entitlements.length === 0 ? (
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Ainda não possui conteúdos digitais na sua biblioteca.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {entitlements.map((item) => {
              const isRevoked = item.status === 'revoked' || item.status === 'refunded';
              const rawUrl =
                item.access_url ||
                item.download_url ||
                (item.access_token ? `${PUBLIC_API_URL}/api/v1/digital-access/${encodeURIComponent(item.access_token)}` : null);
              const accessHref = rawUrl
                ? rawUrl.startsWith('/')
                  ? `${PUBLIC_API_URL}${rawUrl}`
                  : rawUrl
                : null;
              const cover = item.cover_image_url || item.product_cover_url || null;

              return (
                <div key={item.id} className="p-4 rounded-2xl agora-elevated flex gap-4 text-xs">
                  {cover && (
                    <img
                      src={cover}
                      alt={item.product_title || item.title}
                      className="w-16 h-24 object-cover rounded-xl shrink-0 shadow"
                    />
                  )}
                  <div className="flex-1 space-y-2.5 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-bold text-sm leading-snug">{item.product_title || item.title}</div>
                      <span
                        className="px-2 py-0.5 rounded uppercase font-mono-num text-[10px] shrink-0"
                        style={
                          isRevoked
                            ? { background: 'rgba(244,63,94,0.15)', color: '#FDA4AF' }
                            : { background: 'rgba(16,185,129,0.15)', color: '#6EE7B7' }
                        }
                      >
                        {isRevoked ? 'Revogado' : 'Ativo'}
                      </span>
                    </div>
                    {item.expires_at && !isRevoked && (
                      <div className="text-[11px] flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                        <Clock className="w-3 h-3 shrink-0" /> Link seguro válido até{' '}
                        {new Date(item.expires_at).toLocaleTimeString('pt-BR')}
                      </div>
                    )}
                    {!isRevoked && accessHref ? (
                      <a
                        href={accessHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 agora-btn-primary px-4 py-2 rounded-xl text-xs font-bold"
                      >
                        <Download className="w-3.5 h-3.5" /> Descarregar PDF Seguro
                      </a>
                    ) : (
                      <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        {isRevoked ? 'Acesso revogado após reembolso.' : 'Acesso em preparação.'}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Purchase History */}
      <section className="p-6 rounded-3xl agora-surface space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-base">Histórico de Pedidos ({orders.length})</h2>
          <span className="text-[11px] inline-flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Alocação de impacto auditada
          </span>
        </div>
        {orders.length === 0 ? (
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Nenhum pedido de produto digital registado.</p>
        ) : (
          <div className="space-y-2.5 text-xs">
            {orders.map((o) => (
              <div key={o.id} className="p-3.5 rounded-xl agora-elevated flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-bold">{o.product_title || 'Produto Digital'}</div>
                  <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    Estado: <strong className="uppercase">{o.status}</strong> · {new Date(o.created_at).toLocaleDateString('pt-BR')}
                  </div>
                </div>
                <div className="font-mono-num font-bold text-sm">
                  {formatCurrency(o.amount_minor, o.currency)}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
