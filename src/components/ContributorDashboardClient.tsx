'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Heart, Lock, ShieldCheck } from 'lucide-react';
import { apiFetchClient } from '@/lib/api';
import { DashboardSkeleton } from './DashboardSkeleton';
import { BrandSlug, formatMinorBRL } from '@/lib/brand';

export function ContributorDashboardClient({ brandSlug, isPreviewHost }: { brandSlug: BrandSlug; isPreviewHost: boolean }) {
  const [me, setMe] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [prefSaved, setPrefSaved] = useState('');

  const withBrand = (href: string) =>
    isPreviewHost ? `${href}${href.includes('?') ? '&' : '?'}brand=${brandSlug}` : href;

  useEffect(() => {
    Promise.all([
      apiFetchClient<any>('/api/v1/auth/me', {}, brandSlug),
      apiFetchClient<any>('/api/v1/contributions/me/history', {}, brandSlug),
    ]).then(([meRes, histRes]) => {
      if (meRes.ok) setMe(meRes.data);
      if (histRes.ok) setHistory(histRes.data.items || []);
      setLoading(false);
    });
  }, [brandSlug]);

  async function togglePrivacy(field: 'privacyDefaultAnonymous' | 'privacyEmailUpdates', nextVal: boolean) {
    const res = await apiFetchClient<any>(
      '/api/v1/auth/preferences',
      { method: 'PATCH', body: JSON.stringify({ [field]: nextVal }) },
      brandSlug
    );
    if (res.ok) {
      setMe((prev: any) => ({
        ...prev,
        user: {
          ...prev.user,
          [field]: nextVal,
        },
      }));
      setPrefSaved('Preferências de privacidade guardadas.');
      setTimeout(() => setPrefSaved(''), 2500);
    }
  }

  if (loading) return <DashboardSkeleton title="A carregar área do contribuinte..." />;
  if (!me?.user) {
    return (
      <div className="p-8 rounded-3xl agora-surface text-center space-y-4">
        <Lock className="w-8 h-8 mx-auto" style={{ color: 'var(--accent)' }} />
        <div className="font-bold">Autenticação necessária</div>
        <Link href={withBrand('/entrar')} className="inline-block agora-btn-primary px-6 py-2.5 rounded-xl text-xs font-bold">
          Entrar na minha conta
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl agora-surface">
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Contribuições Registadas</div>
          <div className="text-2xl font-mono-num font-extrabold mt-1">{history.length}</div>
        </div>
        <div className="p-5 rounded-2xl agora-surface">
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Total Confirmado (Sandbox)</div>
          <div className="text-2xl font-mono-num font-extrabold mt-1">
            {formatMinorBRL(history.filter((h) => h.status === 'confirmed').reduce((s, h) => s + Number(h.amount_minor), 0))}
          </div>
        </div>
        <div className="p-5 rounded-2xl agora-surface">
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Campanhas Favoritas</div>
          <div className="text-2xl font-mono-num font-extrabold mt-1">{(me.favorites || []).length}</div>
        </div>
      </div>

      {/* Contribution History */}
      <section className="p-6 rounded-3xl agora-surface space-y-4">
        <h2 className="text-lg font-bold">Histórico de Contribuições (Sandbox)</h2>
        {history.length === 0 ? (
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Ainda não realizou contribuições sandbox.</p>
        ) : (
          <div className="space-y-2.5">
            {history.map((h) => (
              <div key={h.id} className="p-4 rounded-2xl agora-elevated flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <Link href={withBrand(`/campanhas/${h.campaign_slug}`)} className="font-bold hover:underline">
                    {h.campaign_title}
                  </Link>
                  <div className="mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    Estado: <strong className="uppercase">{h.status}</strong> · {h.is_anonymous_public ? 'Anónimo público' : 'Nome visível'}
                  </div>
                </div>
                <div className="text-right font-mono-num">
                  <div className="font-bold text-sm">{formatMinorBRL(h.amount_minor)}</div>
                  <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                    {new Date(h.created_at).toLocaleDateString('pt-BR')} · SANDBOX
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Favorites & Privacy Preferences */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="p-6 rounded-3xl agora-surface space-y-3">
          <h2 className="text-base font-bold flex items-center gap-2">
            <Heart className="w-4 h-4" style={{ color: 'var(--accent)' }} /> Campanhas Favoritas
          </h2>
          {(me.favorites || []).length === 0 ? (
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Nenhuma campanha favoritada ainda.</p>
          ) : (
            (me.favorites || []).map((f: any) => (
              <Link key={f.id} href={withBrand(`/campanhas/${f.slug}`)} className="block p-3.5 rounded-xl agora-elevated text-xs font-bold hover:underline">
                {f.title}
              </Link>
            ))
          )}
        </section>

        <section className="p-6 rounded-3xl agora-surface space-y-4">
          <h2 className="text-base font-bold flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" style={{ color: 'var(--accent)' }} /> Preferências de Privacidade
          </h2>
          <label className="flex items-center justify-between gap-3 text-xs cursor-pointer">
            <span>Contribuir de forma anónima por padrão nas listas públicas</span>
            <input
              type="checkbox"
              checked={Boolean(me.user.privacyDefaultAnonymous)}
              onChange={(e) => togglePrivacy('privacyDefaultAnonymous', e.target.checked)}
              className="w-4 h-4"
            />
          </label>
          <label className="flex items-center justify-between gap-3 text-xs cursor-pointer">
            <span>Receber atualizações das campanhas apoiadas</span>
            <input
              type="checkbox"
              checked={Boolean(me.user.privacyEmailUpdates)}
              onChange={(e) => togglePrivacy('privacyEmailUpdates', e.target.checked)}
              className="w-4 h-4"
            />
          </label>
          {prefSaved && <p className="text-xs text-emerald-400">{prefSaved}</p>}
        </section>
      </div>
    </div>
  );
}
