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
  Info,
  Landmark,
  QrCode,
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
  { id: 'pagarpix', label: 'PIX (Brasil)', icon: QrCode, hint: 'Pagamento instantâneo em BRL' },
  { id: 'stripe', label: 'Cartão Internacional (Stripe)', icon: CreditCard, hint: 'BRL, EUR ou USD' },
  { id: 'iban_sepa', label: 'Transferência IBAN / SEPA', icon: Landmark, hint: 'Instruções bancárias com verificação manual' },
  { id: 'whop', label: 'Whop', icon: Globe, hint: 'Checkout externo integrado' },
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
  const [provider, setProvider] = useState<string>('pagarpix');
  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [orderResult, setOrderResult] = useState<any>(null);

  const withBrand = (href: string) =>
    isPreviewHost ? `${href}${href.includes('?') ? '&' : '?'}brand=${brandSlug}` : href;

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
            Aquisição de conteúdos digitais, guias e materiais educativos com alocação transparente de parte ou totalidade do valor para programas institucionais. Esta loja é estritamente separada das doações diretas.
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
          <strong>Separação clara:</strong> a compra de produtos digitais garante acesso privado e seguro na sua Biblioteca Digital após confirmação do pagamento, com registo transparente da parcela destinada à causa associada.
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((prod) => (
            <div key={prod.id} className="rounded-3xl agora-surface overflow-hidden flex flex-col justify-between border" style={{ borderColor: 'var(--border-subtle)' }}>
              {prod.cover_image_url && (
                <img src={prod.cover_image_url} alt={prod.title} className="w-full h-44 object-cover" />
              )}
              <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="px-2.5 py-0.5 rounded-full font-bold uppercase" style={{ background: 'var(--badge-bg)', color: 'var(--badge-text)' }}>
                      {prod.product_type || 'Digital'}
                    </span>
                    <span className="font-mono-num font-bold text-sm" style={{ color: 'var(--accent)' }}>
                      {formatCurrency(prod.price_minor, prod.currency)}
                    </span>
                  </div>
                  <h2 className="font-display font-bold text-lg">{prod.title}</h2>
                  {prod.description && (
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {prod.description}
                    </p>
                  )}
                </div>

                <div className="pt-4 border-t space-y-3" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    Impacto declarado:{' '}
                    <strong style={{ color: 'var(--text-primary)' }}>
                      {prod.impact_allocation_pct
                        ? `${prod.impact_allocation_pct}% destinado à causa`
                        : prod.impact_allocation_minor
                          ? `${formatCurrency(prod.impact_allocation_minor, prod.currency)} destinado à causa`
                          : 'Alocação institucional declarada'}
                    </strong>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelected(prod);
                      setOrderResult(null);
                      setError('');
                    }}
                    className="w-full agora-btn-primary py-3 rounded-xl text-xs font-extrabold cursor-pointer"
                  >
                    Adquirir com impacto
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Checkout Drawer / Panel */}
      {selected && (
        <div className="p-6 sm:p-8 rounded-3xl agora-surface border space-y-5" style={{ borderColor: 'var(--accent)' }}>
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
                Checkout de Produto Digital
              </div>
              <h3 className="font-display text-xl font-bold mt-1">{selected.title}</h3>
              <div className="text-sm font-mono-num font-bold mt-0.5">
                {formatCurrency(selected.price_minor, selected.currency)}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelected(null);
                setOrderResult(null);
              }}
              className="text-xs underline cursor-pointer"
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
                <input
                  type="text"
                  required
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="Seu nome completo"
                  className="px-3.5 py-2.5 rounded-xl agora-elevated text-sm outline-none"
                />
                <input
                  type="email"
                  required
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  placeholder="Seu email (para entrega e biblioteca)"
                  className="px-3.5 py-2.5 rounded-xl agora-elevated text-sm outline-none"
                />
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
                className="w-full agora-btn-primary py-3.5 rounded-xl font-extrabold text-sm cursor-pointer disabled:opacity-60"
              >
                {loading ? 'A preparar pedido...' : `Continuar (${formatCurrency(selected.price_minor, selected.currency)})`}
              </button>
            </form>
          ) : (
            <div className="p-5 rounded-2xl agora-elevated space-y-3 text-xs">
              <div className="font-bold text-sm text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Pedido registado ({orderResult.order?.status || 'pendente'})
              </div>
              {orderResult.checkoutUrl && (
                <a
                  href={orderResult.checkoutUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 agora-btn-primary px-5 py-2.5 rounded-xl text-xs font-bold"
                >
                  Abrir página de pagamento <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              {orderResult.ibanInstructions && (
                <div className="p-3.5 rounded-xl agora-surface space-y-1.5 font-mono-num">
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
              <p style={{ color: 'var(--text-muted)' }}>
                Assim que o pagamento for confirmado, o acesso privado ficará disponível na sua{' '}
                <Link href={withBrand('/painel/biblioteca')} className="underline font-bold" style={{ color: 'var(--accent)' }}>
                  Biblioteca Digital
                </Link>.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
