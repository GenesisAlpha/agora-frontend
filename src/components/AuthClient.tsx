'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { apiFetchClient, setStoredToken } from '@/lib/api';
import { BrandSlug } from '@/lib/brand';

const fieldCls =
  'w-full pl-10 pr-10 py-3 rounded-xl agora-elevated text-sm outline-none agora-focus transition-colors';

type AuthMode = 'login' | 'register' | 'forgot' | 'reset';

export function AuthClient({ brandSlug, isPreviewHost }: { brandSlug: BrandSlug; isPreviewHost: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const resetToken = searchParams.get('reset_token') || searchParams.get('token') || '';
  const confirmToken = searchParams.get('confirm_token') || '';
  const verifiedParam = searchParams.get('verified') === 'true';

  const [mode, setMode] = useState<AuthMode>(resetToken ? 'reset' : 'login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState(
    verifiedParam ? 'O seu email foi confirmado com sucesso. Pode iniciar sessão agora.' : ''
  );
  const [pendingConfirmEmail, setPendingConfirmEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const withBrand = (href: string) =>
    isPreviewHost ? `${href}${href.includes('?') ? '&' : '?'}brand=${brandSlug}` : href;

  useEffect(() => {
    if (!confirmToken) return;
    apiFetchClient<any>(
      '/api/v1/auth/confirm-email',
      { method: 'POST', body: JSON.stringify({ token: confirmToken }) },
      brandSlug
    ).then((res) => {
      if (res.ok) {
        setSuccess('Email confirmado com sucesso! Já pode iniciar sessão com o seu Atlas ID.');
      } else {
        setError(res.data?.message || 'Link de confirmação inválido ou expirado. Solicite um novo email.');
      }
    });
  }, [confirmToken, brandSlug]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (mode === 'register') {
      if (password.length < 8) {
        setError('A palavra-passe deve ter pelo menos 8 caracteres.');
        return;
      }
      if (password !== confirmPassword) {
        setError('As palavras-passe não coincidem.');
        return;
      }
    }

    if (mode === 'reset') {
      if (password.length < 8) {
        setError('A nova palavra-passe deve ter pelo menos 8 caracteres.');
        return;
      }
      if (password !== confirmPassword) {
        setError('As palavras-passe não coincidem.');
        return;
      }
    }

    setLoading(true);
    try {
      if (mode === 'forgot') {
        const res = await apiFetchClient<any>(
          '/api/v1/auth/forgot-password',
          { method: 'POST', body: JSON.stringify({ email: email.trim() }) },
          brandSlug
        );
        if (!res.ok && res.status !== 404) {
          setError(res.data?.message || 'Não foi possível enviar o email de recuperação. Tente novamente.');
          return;
        }
        setSuccess(
          'Se existir uma conta associada a este email, receberá instruções para redefinir a sua palavra-passe nos próximos minutos.'
        );
        return;
      }

      if (mode === 'reset') {
        const res = await apiFetchClient<any>(
          '/api/v1/auth/reset-password',
          { method: 'POST', body: JSON.stringify({ token: resetToken, password }) },
          brandSlug
        );
        if (!res.ok) {
          setError(res.data?.message || 'Não foi possível redefinir a palavra-passe. O link pode ter expirado.');
          return;
        }
        setSuccess('Palavra-passe atualizada com sucesso! Pode iniciar sessão agora.');
        setMode('login');
        setPassword('');
        setConfirmPassword('');
        return;
      }

      const endpoint = mode === 'login' ? '/api/v1/auth/login' : '/api/v1/auth/register';
      const payload =
        mode === 'login'
          ? { email: email.trim(), password }
          : { email: email.trim(), password, displayName: displayName.trim() };

      const res = await apiFetchClient<any>(endpoint, { method: 'POST', body: JSON.stringify(payload) }, brandSlug);
      if (!res.ok) {
        if (res.data?.error === 'email_not_verified') {
          setPendingConfirmEmail(email.trim());
          setError('Confirme o seu endereço de email antes de iniciar sessão.');
          return;
        }
        if (res.data?.error === 'email_already_registered') {
          setError('Este endereço de email já está registado. Tente iniciar sessão ou recuperar a palavra-passe.');
          return;
        }
        setError(res.data?.message || 'Email ou palavra-passe inválidos. Verifique os dados e tente novamente.');
        return;
      }

      if (res.data?.requiresEmailConfirmation) {
        setPendingConfirmEmail(email.trim());
        setSuccess(
          'Conta criada! Enviámos um email de confirmação para o seu endereço. Confirme o seu email para concluir o acesso.'
        );
        return;
      }

      if (res.data?.token) setStoredToken(res.data.token);
      const role = res.data?.user?.platformRole;
      if (mode === 'register') {
        setSuccess('Conta criada com sucesso! Enviámos uma mensagem de boas-vindas para o seu email.');
      }
      setTimeout(
        () => {
          router.push(withBrand(role === 'agora_admin' ? '/painel/admin' : '/painel/promotor'));
        },
        mode === 'register' ? 800 : 0
      );
    } catch {
      setError('Não foi possível ligar ao servidor. Tente novamente dentro de instantes.');
    } finally {
      setLoading(false);
    }
  }

  async function handleResendConfirmation() {
    if (!pendingConfirmEmail) return;
    setResending(true);
    setError('');
    try {
      const res = await apiFetchClient<any>(
        '/api/v1/auth/resend-confirmation',
        { method: 'POST', body: JSON.stringify({ email: pendingConfirmEmail }) },
        brandSlug
      );
      if (res.ok) {
        setSuccess('Novo email de confirmação enviado. Verifique também a caixa de spam.');
      } else {
        setError(res.data?.message || 'Não foi possível reenviar o email de confirmação.');
      }
    } finally {
      setResending(false);
    }
  }

  const headingByMode: Record<AuthMode, string> = {
    login: 'Entrar na sua conta',
    register: 'Criar conta Atlas ID',
    forgot: 'Recuperar palavra-passe',
    reset: 'Definir nova palavra-passe',
  };

  return (
    <div className="rounded-3xl p-6 sm:p-8 agora-surface shadow-2xl space-y-6 h-full flex flex-col justify-between">
      <div className="space-y-6">
        <div className="space-y-3">
          <div className="flex items-center gap-3 pb-1">
            {brandSlug === 'agora' ? (
              <img src="/brand/agora-emblem.png" alt="AGORA" className="w-11 h-11 object-contain" />
            ) : (
              <img src="/brand/ajudar-logo-horizontal.png" alt="AJUDAR" className="h-9 w-auto object-contain rounded-lg" />
            )}
            <div>
              <div
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider"
                style={{ color: 'var(--accent)' }}
              >
                <ShieldCheck className="w-4 h-4" /> Atlas ID
              </div>
              <h1 className="font-display text-2xl font-bold">{headingByMode[mode]}</h1>
            </div>
          </div>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            {mode === 'forgot'
              ? 'Indique o email associado à sua conta para receber o link de recuperação.'
              : mode === 'reset'
                ? 'Escolha uma palavra-passe segura com pelo menos 8 caracteres.'
                : 'Aceda à sua área de contribuinte, promotor ou organização com o seu Atlas ID.'}
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="p-3.5 rounded-xl border text-xs flex items-start gap-2.5"
            style={{ background: 'rgba(244,63,94,0.12)', borderColor: 'rgba(244,63,94,0.45)', color: '#FDA4AF' }}
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{error}</span>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="p-3.5 rounded-xl border text-xs flex items-start gap-2.5"
            style={{ background: 'rgba(16,185,129,0.12)', borderColor: 'rgba(16,185,129,0.4)', color: '#6EE7B7' }}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{success}</span>
          </div>
        )}

        {pendingConfirmEmail && (
          <div className="p-3.5 rounded-xl agora-elevated text-xs flex items-center justify-between gap-3">
            <span style={{ color: 'var(--text-secondary)' }}>
              Não recebeu o email em <strong>{pendingConfirmEmail}</strong>?
            </span>
            <button
              type="button"
              disabled={resending}
              onClick={handleResendConfirmation}
              className="px-3 py-1.5 rounded-lg agora-surface font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${resending ? 'animate-spin' : ''}`} /> Reenviar
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div className="space-y-1.5">
              <label htmlFor="auth-name" className="text-xs font-bold">
                Nome completo
              </label>
              <div className="relative">
                <UserPlus className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                <input
                  id="auth-name"
                  type="text"
                  required
                  minLength={2}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className={fieldCls}
                  placeholder="Como pretende aparecer na plataforma"
                  autoComplete="name"
                />
              </div>
            </div>
          )}

          {mode !== 'reset' && (
            <div className="space-y-1.5">
              <label htmlFor="auth-email" className="text-xs font-bold">
                Email
              </label>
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
          )}

          {mode !== 'forgot' && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="auth-pass" className="text-xs font-bold">
                  {mode === 'reset' ? 'Nova palavra-passe' : 'Palavra-passe'}
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('forgot');
                      setError('');
                      setSuccess('');
                    }}
                    className="text-[11px] font-semibold hover:underline cursor-pointer"
                    style={{ color: 'var(--accent)' }}
                  >
                    Esqueceu a palavra-passe?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                <input
                  id="auth-pass"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={mode === 'login' ? 6 : 8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'login' ? 'A sua palavra-passe' : 'Mínimo de 8 caracteres'}
                  className={fieldCls}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 opacity-70 hover:opacity-100 cursor-pointer"
                  aria-label={showPassword ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          {(mode === 'register' || mode === 'reset') && (
            <div className="space-y-1.5">
              <label htmlFor="auth-pass-confirm" className="text-xs font-bold">
                Confirmar palavra-passe
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
                <input
                  id="auth-pass-confirm"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repita a palavra-passe"
                  className={fieldCls}
                  autoComplete="new-password"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full agora-btn-primary agora-sheen py-3.5 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : mode === 'login' ? (
              <KeyRound className="w-4 h-4" />
            ) : mode === 'register' ? (
              <UserPlus className="w-4 h-4" />
            ) : (
              <Mail className="w-4 h-4" />
            )}
            {loading
              ? 'A processar...'
              : mode === 'login'
                ? 'Entrar'
                : mode === 'register'
                  ? 'Criar conta'
                  : mode === 'forgot'
                    ? 'Enviar link de recuperação'
                    : 'Atualizar palavra-passe'}
          </button>
        </form>

        <div className="text-center text-xs space-y-2">
          {mode === 'login' && (
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
                setSuccess('');
              }}
              className="underline font-semibold cursor-pointer"
              style={{ color: 'var(--accent)' }}
            >
              Ainda não tem conta? Criar conta Atlas ID
            </button>
          )}
          {(mode === 'register' || mode === 'forgot' || mode === 'reset') && (
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
                setSuccess('');
              }}
              className="inline-flex items-center gap-1 underline font-semibold cursor-pointer"
              style={{ color: 'var(--accent)' }}
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Voltar para iniciar sessão
            </button>
          )}
        </div>
      </div>

      <div className="pt-5 border-t text-[11px] leading-relaxed" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
        A sua conta é protegida por autenticação Atlas ID. Nunca partilhe a sua palavra-passe com terceiros.
      </div>
    </div>
  );
}
