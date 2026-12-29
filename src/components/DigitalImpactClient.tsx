'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Globe,
  Heart,
  Info,
  Landmark,
  QrCode,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { apiFetchClient } from '@/lib/api';
import { BrandSlug } from '@/lib/brand';

function formatCurrency(minor: number, currency = 'BRL'): string {
  const cur = (currency || 'BRL').toUpperCase();
  const locale = cur === 'BRL' ? 'pt-BR' : cur === 'EUR' ? 'pt-PT' : 'en-US';
  return new Intl.NumberFormat(locale, { style: 'currency', currency: cur }).format(Number(minor || 0) / 100);
}

const PROVIDERS = [
  { id: 'whop', label: 'Checkout Seguro (Whop)', icon: CreditCard, hint: 'Cartão, Apple Pay / Google Pay em EUR/USD' },
  { id: 'pagarpix', label: 'PIX (Brasil)', icon: QrCode, hint: 'Pagamento instantâneo em BRL' },
  { id: 'stripe', label: 'Cartão Internacional (Stripe)', icon: CreditCard, hint: 'BRL, EUR ou USD' },
  { id: 'iban_sepa', label: 'Transferência IBAN / SEPA', icon: Landmark, hint: 'Instruções bancárias com verificação manual' },
  { id: 'hotmart', label: 'Hotmart', icon: Globe, hint: 'Checkout externo integrado' },
];

export function DigitalImpactClient({
  initialProducts,
  brandSlug,
  isPreviewHost,
}: {
  initialProducts: any[];
  brandSlug: BrandSlug;
  isPreviewHost: boolean;
}) {
  const [products] = useState<any[]>(initialProducts);
  const [selected, setSelected] = useState<any>(null);
  const [provider, setProvider] = useState<string>('whop');
  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [orderResult, setOrderResult] = useState<any>(null);

  const withBrand = (href: string) =>
    isPreviewHost ? `${href}${href.includes('?') ? '&' : '?'}brand=${brandSlug}` : href;

  function openCheckout(prod: any) {
    setSelected(prod);
    const defaultProv =
      prod.default_provider ||
      prod.provider ||
      (String(prod.currency || '').toUpperCase() === 'EUR' ? 'whop' : 'pagarpix');
    setProvider(defaultProv);
    setOrderResult(null);
    setError('');
  }

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setError('');
    setLoading(true);
    try {
      const idempotencyKey = `dig-${selected.id.slice(0, 8)}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const res = await apiFetchClient<any>(
        '/api/v1/digital-orders',
        {
          method: 'POST',
          headers: { 'idempotency-key': idempotencyKey },
          body: JSON.stringify({
            productId: selected.id,
            provider,
            buyerName: buyerName.trim(),
            buyerEmail: buyerEmail.trim(),
            idempotencyKey,
          }),
        },
        brandSlug
      );
      if (!res.ok) {
        setError(res.data?.message || 'Não foi possível iniciar o pedido neste momento.');
        return;
      }
      setOrderResult(res.data);
    } finally {
      setLoading(false);
    }
  }

  const checkoutConfigId =
    orderResult?.checkoutConfigId ||
    orderResult?.whop?.checkoutConfigId ||
    orderResult?.order?.checkout_config_id ||
    null;

  const purchaseUrl =
    orderResult?.purchaseUrl ||
    orderResult?.checkoutUrl ||
    orderResult?.whop?.purchaseUrl ||
    orderResult?.order?.checkout_url ||
    null;

  const embedSrc = checkoutConfigId
    ? `https://whop.com/embedded/checkout/${encodeURIComponent(checkoutConfigId)}?theme=${brandSlug === 'agora' ? 'dark' : 'light'}`
    : null;

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest" style={{ color: 'var(--accent)' }}>
            <ShoppingBag className="w-4 h-4" /> AGORA Impacto Digital
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
            Produtos digitais com impacto social declarado
          </h1>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Aquisição de eBooks, guias e materiais educativos com impacto social declarado e entrega automática na sua Biblioteca Digital. Esta loja é estritamente separada das doações diretas.
          </p>
        </div>
        <Link
          href={withBrand('/painel/biblioteca')}
          className="px-5 py-2.5 rounded-xl agora-surface text-xs font-bold inline-flex items-center gap-1.5 hover:opacity-90"
        >
          <BookOpen className="w-4 h-4" style={{ color: 'var(--accent)' }} /> A minha Biblioteca Digital
        </Link>
      </div>

      <div className="p-4 rounded-2xl agora-surface border text-xs flex items-start gap-2.5" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
        <Info className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent)' }} />
        <span>
          <strong>Separação clara:</strong> a compra de produtos digitais garante acesso privado e seguro ao ficheiro PDF na sua Biblioteca Digital após confirmação do pagamento, com registo transparente do impacto destinado à missão associada.
        </span>
      </div>

      {products.length === 0 ? (
        <div className="p-10 rounded-3xl agora-surface text-center space-y-4">
          <Sparkles className="w-9 h-9 mx-auto" style={{ color: 'var(--accent)' }} />
          <h2 className="font-display text-xl font-bold">Catálogo digital em preparação</h2>
          <p className="text-xs max-w-lg mx-auto leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            Em breve disponibilizaremos conteúdos digitais ligados aos nossos programas institucionais verificados, com entrega automática na sua Biblioteca Digital.
          </p>
          <Link href={withBrand('/programas')} className="inline-block agora-btn-primary px-6 py-2.5 rounded-xl text-xs font-bold">
            Conhecer Programas Institucionais
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {products.map((prod) => {
            const impactText =
              prod.allocation_description ||
              prod.impact_label ||
              prod.metadata?.impactLabel ||
              (prod.impact_allocation_pct
                ? `${prod.impact_allocation_pct}% destinado à causa`
                : prod.impact_allocation_minor
                  ? `${formatCurrency(prod.impact_allocation_minor, prod.currency)} destinado à causa`
                  : 'Impacto social declarado');
            return (
              <div
                key={prod.id}
                className="rounded-3xl agora-surface overflow-hidden border grid grid-cols-1 sm:grid-cols-12"
                style={{ borderColor: 'var(--border-strong)' }}
              >
                {prod.cover_image_url && (
                  <div className="sm:col-span-5 relative min-h-[280px] sm:min-h-full bg-black/30 flex items-center justify-center p-4">
                    <img
                      src={prod.cover_image_url}
                      alt={prod.title}
                      className="w-full max-w-[240px] sm:max-w-none h-auto max-h-[340px] object-contain rounded-2xl shadow-2xl"
                    />
                  </div>
                )}
                <div className={`${prod.cover_image_url ? 'sm:col-span-7' : 'sm:col-span-12'} p-6 sm:p-7 flex flex-col justify-between gap-5`}>
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <span
                        className="px-2.5 py-1 rounded-full font-bold uppercase tracking-wider"
                        style={{ background: 'var(--badge-bg)', color: 'var(--badge-text)' }}
                      >
                        {prod.product_type || 'eBook Digital · PDF'}
                      </span>
                      <span className="font-mono-num font-extrabold text-lg" style={{ color: 'var(--accent)' }}>
                        {formatCurrency(prod.price_minor, prod.currency)}
                      </span>
                    </div>

                    <h2 className="font-display font-bold text-xl sm:text-2xl leading-tight">{prod.title}</h2>

                    {/* Mission Highlight Pill */}
                    <div
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border"
                      style={{
                        background: 'rgba(16,185,129,0.12)',
                        borderColor: 'rgba(16,185,129,0.35)',
                        color: '#6EE7B7',
                      }}
                    >
                      <Heart className="w-3.5 h-3.5 fill-current shrink-0" />
                      <span>Missão: {impactText}</span>
                    </div>

                    {prod.description && (
                      <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-line" style={{ color: 'var(--text-secondary)' }}>
                        {prod.description}
                      </p>
                    )}
                  </div>

                  <div className="pt-4 border-t space-y-2.5" style={{ borderColor: 'var(--border-subtle)' }}>
                    <button
                      type="button"
                      onClick={() => openCheckout(prod)}
                      className="w-full agora-btn-primary agora-sheen py-3.5 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer flex items-center justify-center gap-2"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      Adquirir eBook (Checkout Seguro)
                    </button>
                    <p className="text-[11px] text-center" style={{ color: 'var(--text-muted)' }}>
                      Entrega imediata na sua Biblioteca Digital e por email após confirmação.
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Checkout Modal / Embedded Whop Panel */}
      {selected && (
        <div
          id="digital-checkout-panel"
          className="p-6 sm:p-8 rounded-3xl agora-surface border space-y-5 shadow-2xl"
          style={{ borderColor: 'var(--accent)' }}
        >
          <div className="flex items-start justify-between gap-4 border-b pb-4" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="flex items-center gap-4">
              {selected.cover_image_url && (
                <img
                  src={selected.cover_image_url}
                  alt={selected.title}
                  className="w-14 h-20 object-cover rounded-xl shadow hidden sm:block"
                />
              )}
              <div>
                <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                  Checkout Seguro · Produto Digital
                </div>
                <h3 className="font-display text-xl font-bold mt-0.5">{selected.title}</h3>
                <div className="flex flex-wrap items-center gap-3 mt-1">
                  <span className="text-sm font-mono-num font-extrabold">
                    {formatCurrency(selected.price_minor, selected.currency)}
                  </span>
                  {(selected.allocation_description || selected.impact_label || selected.metadata?.impactLabel) && (
                    <span className="text-xs font-semibold text-emerald-400">
                      ♥ {selected.allocation_description || selected.impact_label || selected.metadata?.impactLabel}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelected(null);
                setOrderResult(null);
              }}
              className="text-xs underline cursor-pointer shrink-0"
            >
              Fechar
            </button>
          </div>

          {error && (
            <div role="alert" className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {!orderResult ? (
            <form onSubmit={handleCheckout} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Seu nome completo</label>
                  <input
                    type="text"
                    required
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    placeholder="Como prefere ser identificado"
                    className="w-full px-3.5 py-2.5 rounded-xl agora-elevated text-sm outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold">Seu email (para receber o PDF seguro)</label>
                  <input
                    type="email"
                    required
                    value={buyerEmail}
                    onChange={(e) => setBuyerEmail(e.target.value)}
                    placeholder="voce@exemplo.com"
                    className="w-full px-3.5 py-2.5 rounded-xl agora-elevated text-sm outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold">Método de pagamento</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                  {PROVIDERS.map((p) => {
                    const Icon = p.icon;
                    return (
                      <button
                        type="button"
                        key={p.id}
                        onClick={() => setProvider(p.id)}
                        className="p-3 rounded-xl text-left text-xs cursor-pointer transition-colors"
                        style={
                          provider === p.id
                            ? { background: 'var(--accent)', color: 'var(--accent-ink)' }
                            : { background: 'var(--bg-elevated)', color: 'var(--text-primary)' }
                        }
                      >
                        <Icon className="w-4 h-4 mb-1" />
                        <div className="font-bold">{p.label}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full agora-btn-primary agora-sheen py-3.5 rounded-xl font-extrabold text-sm cursor-pointer disabled:opacity-60"
              >
                {loading
                  ? 'A preparar checkout seguro...'
                  : `Continuar para Pagamento (${formatCurrency(selected.price_minor, selected.currency)})`}
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl agora-elevated flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="font-bold text-sm text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Checkout seguro pronto ({orderResult.order?.status || 'pendente'})
                </div>
                {purchaseUrl && (
                  <a
                    href={purchaseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 agora-btn-primary px-4 py-2 rounded-xl text-xs font-bold"
                  >
                    Abrir checkout em nova janela <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              {/* Whop Embedded Checkout iframe */}
              {embedSrc && (
                <div
                  className="rounded-2xl overflow-hidden border bg-white/5"
                  style={{ borderColor: 'var(--border-strong)' }}
                >
                  <iframe
                    src={embedSrc}
                    title={`Checkout Seguro — ${selected.title}`}
                    className="w-full min-h-[660px] border-0"
                    allow="payment; clipboard-write"
                    sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation"
                  />
                </div>
              )}

              {orderResult.ibanInstructions && (
                <div className="p-4 rounded-xl agora-elevated space-y-1.5 font-mono-num text-xs">
                  <div className="font-bold text-amber-300">Instruções de Transferência IBAN / SEPA</div>
                  <div>Titular: {orderResult.ibanInstructions.accountHolder}</div>
                  <div>IBAN: {orderResult.ibanInstructions.iban}</div>
                  {orderResult.ibanInstructions.bic && <div>BIC/SWIFT: {orderResult.ibanInstructions.bic}</div>}
                  <div>Referência única: <strong>{orderResult.ibanInstructions.reference}</strong></div>
                  <p className="font-sans text-[11px] pt-1" style={{ color: 'var(--text-muted)' }}>
                    O acesso digital é libertado após verificação bancária do pagamento. O envio de comprovativo não confirma automaticamente a entrega.
                  </p>
                </div>
              )}

              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Assim que o pagamento for confirmado, o seu eBook em PDF ficará imediatamente disponível na sua{' '}
                <Link href={withBrand('/painel/biblioteca')} className="underline font-bold" style={{ color: 'var(--accent)' }}>
                  Biblioteca Digital
                </Link>{' '}
                e será enviado por email.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
