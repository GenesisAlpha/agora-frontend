'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { AlertCircle, CheckCircle2, KeyRound, Loader2, Lock, Mail, ShieldCheck, UserPlus } from 'lucide-react';
import { apiFetchClient, setStoredToken } from '@/lib/api';
import { BrandSlug } from '@/lib/brand';

const DEMO_ACCOUNTS = [
  { label: 'AGORA Admin', email: 'admin@agora.charity', pass: 'AgoraAdmin2026!', target: '/painel/admin', hint: 'Acesso total de administração' },
  { label: 'Promotor / Igreja', email: 'pastor.mateus@igrejaesperanca.demo', pass: 'AgoraDemo2026!', target: '/painel/promotor', hint: 'Gestão de campanhas' },
  { label: 'Contribuinte', email: 'apoiador@agora.demo', pass: 'AgoraDemo2026!', target: '/painel/contribuinte', hint: 'Apoios e favoritos' },
];

const fieldCls =
  'w-full pl-10 pr-10 py-3 rounded-xl agora-elevated text-sm outline-none agora-focus transition-colors';

export function AuthClient({ brandSlug, isPreviewHost }: { brandSlug: BrandSlug; isPreviewHost: boolean }) {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const withBrand = (href: string) =>
    isPreviewHost ? `${href}${href.includes('?') ? '&' : '?'}brand=${brandSlug}` : href;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/api/v1/auth/login' : '/api/v1/auth/register';
      const payload = mode === 'login' ? { email, password } : { email, password, displayName };
      const res = await apiFetchClient<any>(endpoint, { method: 'POST', body: JSON.stringify(payload) }, brandSlug);
      if (!res.ok) {
        setError(res.data?.message || res.data?.error || 'Falha na autenticação. Verifique as credenciais.');
        return;
      }
      if (res.data?.token) setStoredToken(res.data.token);
      const role = res.data?.user?.platformRole;
      if (mode === 'register') setSuccess('Conta criada. A redirecionar para o seu painel...');
      setTimeout(() => {
        router.push(withBrand(role === 'agora_admin' ? '/painel/admin' : '/painel/promotor'));
      }, mode === 'register' ? 650 : 0);
    } catch {
      setError('Não foi possível contactar o servidor. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-3xl p-6 sm:p-8 agora-surface shadow-2xl space-y-6 h-full">
      <div className="space-y-3">
        <div className="flex items-center gap-3 pb-1">
          <img src="/brand/agora-emblem.png" alt="AGORA" className="w-11 h-11 object-contain" />
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
              <ShieldCheck className="w-4 h-4" /> Atlas ID &amp; Acesso Sandbox AGORA
            </div>
            <h1 className="font-display text-2xl font-bold">
              {mode === 'login' ? 'Entrar na Plataforma' : 'Criar Conta Promotor'}
            </h1>
          </div>
        </div>
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
          Suporta credenciais autorizadas Atlas ID e contas demonstrativas AGORA com permissões independentes das
          operações financeiras AtlasCore.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="p-3.5 rounded-xl border text-xs inline-flex items-start gap-2.5"
          style={{ background: 'rgba(244,63,94,0.12)', borderColor: 'rgba(244,63,94,0.45)', color: '#FDA4AF' }}
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span className="leading-relaxed">{error}</span>
        </div>
      )}
      {success && (
        <div
          role="status"
          className="p-3.5 rounded-xl border text-xs inline-flex items-start gap-2.5"
          style={{ background: 'rgba(16,185,129,0.12)', borderColor: 'rgba(16,185,129,0.4)', color: '#6EE7B7' }}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span className="leading-relaxed">{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === 'register' && (
          <div className="space-y-1.5">
            <label htmlFor="auth-name" className="text-xs font-bold">Nome completo</label>
            <div className="relative">
              <UserPlus className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
              <input
                id="auth-name"
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className={fieldCls}
                placeholder="Como aparecerei na plataforma"
              />
            </div>
          </div>
        )}
        <div className="space-y-1.5">
          <label htmlFor="auth-email" className="text-xs font-bold">Email</label>
          <div className="relative">
            <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nome@organizacao.org"
              className={fieldCls}
              autoComplete="email"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="auth-pass" className="text-xs font-bold">Palavra-passe</label>
          <div className="relative">
            <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
            <input
              id="auth-pass"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={fieldCls}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full agora-btn-primary agora-sheen py-3.5 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : mode === 'login' ? (
            <KeyRound className="w-4 h-4" />
          ) : (
            <UserPlus className="w-4 h-4" />
          )}
          {loading ? 'A autenticar...' : mode === 'login' ? 'Entrar' : 'Criar conta'}
        </button>
      </form>

      <div className="text-center text-xs">
        <button
          type="button"
          onClick={() => {
            setMode(mode === 'login' ? 'register' : 'login');
            setError('');
            setSuccess('');
          }}
          className="underline font-semibold cursor-pointer"
          style={{ color: 'var(--accent)' }}
        >
          {mode === 'login' ? 'Não tem conta? Criar conta sandbox' : 'Já tem conta? Iniciar sessão'}
        </button>
      </div>

      {/* Sandbox Demo Quick Fill */}
      <div className="pt-5 border-t space-y-3" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
          Perfis Demonstrativos Sandbox (1 clique)
        </div>
        <div className="grid grid-cols-1 gap-2">
          {DEMO_ACCOUNTS.map((acc) => (
            <button
              key={acc.email}
              type="button"
              onClick={() => {
                setMode('login');
                setEmail(acc.email);
                setPassword(acc.pass);
              }}
              className="p-3 rounded-xl agora-elevated text-left hover:opacity-90 cursor-pointer transition-opacity group"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold">{acc.label}</span>
                <span className="text-[10px] font-mono-num" style={{ color: 'var(--text-muted)' }}>
                  {acc.hint}
                </span>
              </div>
              <div className="text-[10px] font-mono-num mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>
                {acc.email}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
