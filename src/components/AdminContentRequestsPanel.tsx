'use client';

import { useEffect, useState } from 'react';
import { RefreshCw, Sparkles } from 'lucide-react';
import { apiFetchClient } from '@/lib/api';
import { BrandSlug } from '@/lib/brand';

export function AdminContentRequestsPanel({ brandSlug }: { brandSlug: BrandSlug }) {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [feedback, setFeedback] = useState('');

  async function load() {
    setLoading(true);
    const res = await apiFetchClient<any>('/api/v1/content-production-requests', {}, brandSlug);
    if (res.ok) setItems(res.data?.items || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, [brandSlug]);

  async function updateStatus(id: string, status: string) {
    setBusyId(id);
    setFeedback('');
    try {
      const res = await apiFetchClient<any>(
        `/api/v1/content-production-requests/${id}`,
        { method: 'PATCH', body: JSON.stringify({ status }) },
        brandSlug
      );
      if (res.ok) {
        setFeedback(`Pedido atualizado para ${status}.`);
        await load();
      } else {
        setFeedback(res.data?.message || 'Não foi possível atualizar o pedido.');
      }
    } finally {
      setBusyId('');
    }
  }

  return (
    <section className="p-6 rounded-3xl agora-surface space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-bold text-base flex items-center gap-2">
            <Sparkles className="w-4 h-4" style={{ color: 'var(--accent)' }} /> Pedidos de Produção Digital Team AGORA ({items.length})
          </h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
            Fila editorial de organizações solicitando criação de conteúdo digital (30% internacional).
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          className="px-3 py-1.5 rounded-xl agora-elevated text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Atualizar
        </button>
      </div>

      {feedback && <div className="p-3 rounded-xl agora-elevated text-xs font-semibold text-emerald-400">{feedback}</div>}

      {loading ? (
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>A carregar pedidos...</p>
      ) : items.length === 0 ? (
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Nenhum pedido de produção digital pendente.</p>
      ) : (
        <div className="space-y-2.5 text-xs">
          {items.map((r) => (
            <div key={r.id} className="p-3.5 rounded-xl agora-elevated flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="font-bold">
                  {r.title}{' '}
                  <span className="ml-1 px-2 py-0.5 rounded uppercase font-mono-num text-[10px] agora-surface">
                    {r.status}
                  </span>
                </div>
                <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  Tema: {r.theme} · Público: {r.target_audience || 'Geral'} · {new Date(r.created_at).toLocaleDateString('pt-BR')}
                </div>
                {r.brief && <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>{r.brief}</p>}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['in_review', 'in_production', 'completed', 'rejected'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    disabled={busyId === r.id || r.status === st}
                    onClick={() => updateStatus(r.id, st)}
                    className="px-2.5 py-1 rounded-lg agora-surface text-[11px] font-bold cursor-pointer disabled:opacity-40"
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
