'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { KeyRound, ShieldCheck, UserPlus } from 'lucide-react';
import { apiFetchClient, setStoredToken } from '@/lib/api';
import { BrandSlug } from '@/lib/brand';

const DEMO_ACCOUNTS = [
  { label: 'AGORA Admin', email: 'admin@agora.charity', pass: 'AgoraAdmin2026!', target: '/painel/admin' },
  { label: 'Promotor / Igreja', email: 'pastor.mateus@igrejaesperanca.demo', pass: 'AgoraDemo2026!', target: '/painel/promotor' },
  { label: 'Contribuinte', email: 'apoiador@agora.demo', pass: 'AgoraDemo2026!', target: '/painel/contribuinte' },
];

export function AuthClient({ brandSlug, isPreviewHost }: { brandSlug: BrandSlug; isPreviewHost: boolean }) {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const withBrand = (href: string) =>
    isPreviewHost ? `${href}${href.includes('?') ? '&' : '?'}brand=${brandSlug}` : href;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/api/v1/auth/login' : '/api/v1/auth/register';
      const payload = mode === 'login' ? { email, password } : { email, password, displayName };
      const res = await apiFetchClient<any>(endpoint, { method: 'POST', body: JSON.stringify(payload) }, brandSlug);
      if (!res.ok) {
        setError(res.data?.message || res.data?.error || 'Falha na autenticação.');
        return;
      }
      if (res.data?.token) setStoredToken(res.data.token);
      const role = res.data?.user?.platformRole;
      router.push(withBrand(role === 'agora_admin' ? '/painel/admin' : '/painel/promotor'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-3xl p-6 sm:p-8 agora-surface shadow-2xl space-y-6">
      <div className="space-y-2">
        <div className="flex items-center gap-3 pb-1">
          <img src="/brand/agora-emblem.png" alt="AGORA" className="w-10 h-10 object-contain" />
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
              <ShieldCheck className="w-4 h-4" /> Atlas ID & Acesso Sandbox AGORA
            </div>
            <h1 className="font-display text-2xl font-bold">{mode === 'login' ? 'Entrar na Plataforma' : 'Criar Conta Promotor'}</h1>
          </div>
        </div>
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
          Suporta credenciais autorizadas Atlas ID e contas demonstrativas AGORA com permissões independentes das
          operações financeiras AtlasCore.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === 'register' && (
          <div className="space-y-1">
            <label className="text-xs font-bold">Nome completo</label>
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl agora-elevated text-sm outline-none"
            />
          </div>
        )}
        <div className="space-y-1">
          <label className="text-xs font-bold">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nome@organizacao.org"
            className="w-full px-3.5 py-2.5 rounded-xl agora-elevated text-sm outline-none"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold">Palavra-passe</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl agora-elevated text-sm outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full agora-btn-primary py-3.5 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          {mode === 'login' ? <KeyRound className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
          {loading ? 'A autenticar...' : mode === 'login' ? 'Entrar' : 'Criar conta'}
        </button>
      </form>

      <div className="text-center text-xs">
        <button
          type="button"
          onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
          className="underline font-semibold cursor-pointer"
          style={{ color: 'var(--accent)' }}
        >
          {mode === 'login' ? 'Não tem conta? Criar conta sandbox' : 'Já tem conta? Iniciar sessão'}
        </button>
      </div>

      {/* Sandbox Demo Quick Fill */}
      <div className="pt-4 border-t space-y-2" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
          Perfis Demonstrativos Sandbox (1 clique)
        </div>
        <div className="grid grid-cols-3 gap-2">
          {DEMO_ACCOUNTS.map((acc) => (
            <button
              key={acc.email}
              type="button"
              onClick={() => {
                setMode('login');
                setEmail(acc.email);
                setPassword(acc.pass);
              }}
              className="p-2 rounded-xl agora-elevated text-[11px] font-semibold hover:opacity-80 cursor-pointer"
            >
              {acc.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
