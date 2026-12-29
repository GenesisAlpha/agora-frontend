'use client';

import { useEffect, useState } from 'react';
import {
  ArrowDownToLine,
  CheckCircle2,
  RefreshCw,
  Send,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { apiFetchClient } from '@/lib/api';
import { BrandSlug, formatMinorBRL } from '@/lib/brand';
import { sanitizeCampaignTitle } from '@/lib/demo-campaigns';

export function AdminWithdrawalsPanel({ brandSlug }: { brandSlug: BrandSlug }) {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [txidMap, setTxidMap] = useState<Record<string, string>>({});
  const [receiptMap, setReceiptMap] = useState<Record<string, string>>({});
  const [notesMap, setNotesMap] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState('');

  async function load() {
    setLoading(true);
    const res = await apiFetchClient<any>('/api/v1/withdrawals', {}, brandSlug);
    if (res.ok) setItems(res.data.items || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, [brandSlug]);

  async function callAction(id: string, path: string, body: Record<string, any>, successMsg: string) {
    setBusyId(id);
    setFeedback('');
    try {
      const res = await apiFetchClient<any>(path, { method: 'POST', body: JSON.stringify(body) }, brandSlug);
      if (res.ok) {
        setFeedback(successMsg);
        await load();
      } else {
        setFeedback(res.data?.message || res.data?.error || 'Não foi possível concluir esta ação.');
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
            <ArrowDownToLine className="w-4 h-4" style={{ color: 'var(--accent)' }} /> Levantamentos Assistidos ({items.length})
          </h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
            Aprovar, rejeitar, encaminhar, registar TXID/comprovativo, confirmar execução e reconciliar pedidos (Modo A e Modo B).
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

      {feedback && (
        <div role="status" className="p-3 rounded-xl agora-elevated text-xs font-semibold text-emerald-400">
          {feedback}
        </div>
      )}

      {loading ? (
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>A carregar pedidos de levantamento...</p>
      ) : items.length === 0 ? (
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Nenhum pedido de levantamento registado.</p>
      ) : (
        <div className="space-y-3 text-xs">
          {items.map((w) => {
            const busy = busyId === w.id;
            const modeLabel =
              w.mode === 'direct_assisted' || w.mode === 'auto'
                ? 'Modo A · Direto Assistido'
                : 'Modo B · Análise Manual';
            return (
              <div key={w.id} className="p-4 rounded-2xl agora-elevated space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold">{sanitizeCampaignTitle(w.organization_name || 'Organização')}</span>
                      <span className="font-mono-num font-extrabold text-sm">{formatMinorBRL(w.amount_minor)}</span>
                      <span className="px-2 py-0.5 rounded uppercase font-mono-num text-[10px] agora-surface">
                        {w.status}
                      </span>
                      <span className="text-[10px] font-mono-num" style={{ color: 'var(--text-muted)' }}>
                        {modeLabel}
                      </span>
                      {w.ticket_code && (
                        <span className="text-[10px] font-mono-num px-2 py-0.5 rounded agora-surface">
                          {w.ticket_code}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] font-mono-num" style={{ color: 'var(--text-muted)' }}>
                      Destino ({String(w.destination_type || 'pix').toUpperCase()}): {w.destination_key} ·{' '}
                      {new Date(w.created_at).toLocaleString('pt-BR')}
                      {w.execution_txid ? ` · TXID: ${w.execution_txid}` : ''}
                    </div>
                  </div>

                  {/* Primary workflow buttons */}
                  <div className="flex flex-wrap gap-1.5">
                    {(w.status === 'pending_review' || w.status === 'reserved') && (
                      <>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            callAction(
                              w.id,
                              `/api/v1/withdrawals/${w.id}/decision`,
                              { decision: 'approve', notes: notesMap[w.id] || 'Aprovado na administração.' },
                              'Levantamento aprovado.'
                            )
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        >
                          <CheckCircle2 className="w-3 h-3" /> Aprovar
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            callAction(
                              w.id,
                              `/api/v1/withdrawals/${w.id}/decision`,
                              { decision: 'reject', notes: notesMap[w.id] || 'Rejeitado na análise operacional.' },
                              'Levantamento rejeitado.'
                            )
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-rose-600 text-white font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        >
                          <XCircle className="w-3 h-3" /> Rejeitar
                        </button>
                      </>
                    )}

                    {(w.status === 'approved' || w.status === 'reserved') && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          callAction(
                            w.id,
                            `/api/v1/withdrawals/${w.id}/forward`,
                            { notes: notesMap[w.id] || 'Encaminhado para execução assistida.' },
                            'Pedido encaminhado para execução.'
                          )
                        }
                        className="px-2.5 py-1.5 rounded-lg bg-indigo-600 text-white font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        <Send className="w-3 h-3" /> Encaminhar
                      </button>
                    )}

                    {w.status === 'executed' && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          callAction(
                            w.id,
                            `/api/v1/withdrawals/${w.id}/reconcile`,
                            { notes: notesMap[w.id] || 'Reconciliado e cliente notificado.' },
                            'Levantamento reconciliado com sucesso.'
                          )
                        }
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-700 text-white font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        <ShieldCheck className="w-3 h-3" /> Reconciliar
                      </button>
                    )}
                  </div>
                </div>

                {/* Record TXID / Comprovativo & Confirm Execution */}
                {(w.status === 'approved' || w.status === 'forwarded') && (
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                    <input
                      type="text"
                      value={txidMap[w.id] || ''}
                      onChange={(e) => setTxidMap((m) => ({ ...m, [w.id]: e.target.value }))}
                      placeholder="TXID / EndToEndID obrigatório"
                      className="sm:col-span-4 px-3 py-1.5 rounded-lg agora-surface font-mono-num text-xs outline-none"
                    />
                    <input
                      type="url"
                      value={receiptMap[w.id] || ''}
                      onChange={(e) => setReceiptMap((m) => ({ ...m, [w.id]: e.target.value }))}
                      placeholder="URL do comprovativo (opcional)"
                      className="sm:col-span-4 px-3 py-1.5 rounded-lg agora-surface text-xs outline-none"
                    />
                    <input
                      type="text"
                      value={notesMap[w.id] || ''}
                      onChange={(e) => setNotesMap((m) => ({ ...m, [w.id]: e.target.value }))}
                      placeholder="Nota operacional"
                      className="sm:col-span-2 px-3 py-1.5 rounded-lg agora-surface text-xs outline-none"
                    />
                    <button
                      type="button"
                      disabled={busy || !(txidMap[w.id] || '').trim()}
                      onClick={() =>
                        callAction(
                          w.id,
                          `/api/v1/withdrawals/${w.id}/execute`,
                          {
                            txid: (txidMap[w.id] || '').trim(),
                            receiptUrl: (receiptMap[w.id] || '').trim() || undefined,
                            notes: (notesMap[w.id] || '').trim() || undefined,
                          },
                          'Execução confirmada com TXID registado.'
                        )
                      }
                      className="sm:col-span-2 agora-btn-primary py-1.5 rounded-lg font-bold cursor-pointer disabled:opacity-50"
                    >
                      Confirmar Execução
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
