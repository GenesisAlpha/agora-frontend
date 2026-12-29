'use client';

import React, { Component, useMemo, useState } from 'react';
import { loadWhop } from '@whop/elements';
import { Checkout, CheckoutElement, WhopElements } from '@whop/elements-react';
import { ExternalLink, Loader2, RefreshCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
}

class EmbedErrorBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export function WhopCheckoutEmbedBox({
  checkoutConfigId,
  planId,
  purchaseUrl,
  returnUrl,
  theme = 'dark',
}: {
  checkoutConfigId?: string | null;
  planId?: string | null;
  purchaseUrl?: string | null;
  returnUrl?: string;
  theme?: 'dark' | 'light';
}) {
  const [loadFailed, setLoadFailed] = useState(false);
  const [retryFn, setRetryFn] = useState<(() => void) | null>(null);

  const elementsPromise = useMemo(() => {
    if (typeof window === 'undefined') return null;
    try {
      return loadWhop();
    } catch {
      return null;
    }
  }, []);

  const resolvedReturnUrl = useMemo(() => {
    if (returnUrl) return returnUrl;
    if (typeof window !== 'undefined') {
      return `${window.location.origin}/painel/biblioteca`;
    }
    return 'https://www.agora.charity/painel/biblioteca';
  }, [returnUrl]);

  const fallbackUi = (
    <div className="p-6 rounded-2xl agora-elevated text-center space-y-3 text-xs">
      <p style={{ color: 'var(--text-secondary)' }}>
        O formulário incorporado não pôde ser carregado neste navegador. Conclua o pagamento seguro na janela dedicada:
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        {purchaseUrl && (
          <a
            href={purchaseUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 agora-btn-primary px-5 py-2.5 rounded-xl font-bold"
          >
            Concluir pagamento seguro <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
        {retryFn && (
          <button
            type="button"
            onClick={() => {
              setLoadFailed(false);
              retryFn();
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl agora-surface font-bold cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Tentar novamente
          </button>
        )}
      </div>
    </div>
  );

  if (!checkoutConfigId && !planId) {
    return purchaseUrl ? fallbackUi : null;
  }

  const checkoutProps = checkoutConfigId
    ? { checkoutConfiguration: checkoutConfigId, returnUrl: resolvedReturnUrl }
    : { plan: planId!, returnUrl: resolvedReturnUrl };

  return (
    <div className="space-y-3">
      {loadFailed ? (
        fallbackUi
      ) : (
        <EmbedErrorBoundary fallback={fallbackUi}>
          <div
            className="rounded-2xl overflow-hidden border p-2 sm:p-3"
            style={{
              borderColor: 'var(--border-strong)',
              background: theme === 'dark' ? 'rgba(5,13,28,0.65)' : '#FFFFFF',
            }}
          >
            <WhopElements
              elements={elementsPromise}
              onLoadError={(_err, retry) => {
                setLoadFailed(true);
                setRetryFn(() => retry);
              }}
            >
              <Checkout
                {...checkoutProps}
                fallback={
                  <div className="py-12 flex flex-col items-center justify-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                    <Loader2 className="w-5 h-5 animate-spin" style={{ color: 'var(--accent)' }} />
                    <span>A preparar pagamento internacional seguro...</span>
                  </div>
                }
              >
                <CheckoutElement className="min-h-[480px] w-full" />
              </Checkout>
            </WhopElements>
          </div>
        </EmbedErrorBoundary>
      )}

      {purchaseUrl && (
        <div className="flex justify-end">
          <a
            href={purchaseUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline"
            style={{ color: 'var(--accent)' }}
          >
            Abrir pagamento em nova janela <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      )}
    </div>
  );
}
