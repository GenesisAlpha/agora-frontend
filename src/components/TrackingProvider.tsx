'use client';

import { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { apiFetchClient } from '@/lib/api';
import { BrandSlug } from '@/lib/brand';
import {
  captureUtmsFromUrl,
  getAnalyticsConsent,
  setAnalyticsConsent,
} from '@/lib/tracking';

interface PublicMarketingConfig {
  metaPixelId?: string | null;
  tiktokPixelId?: string | null;
  ga4MeasurementId?: string | null;
  googleAdsId?: string | null;
}

function injectScriptOnce(id: string, src: string, inline?: string) {
  if (typeof document === 'undefined' || document.getElementById(id)) return;
  const s = document.createElement('script');
  s.id = id;
  if (src) {
    s.src = src;
    s.async = true;
  } else if (inline) {
    s.textContent = inline;
  }
  document.head.appendChild(s);
}

export function TrackingProvider({ brandSlug }: { brandSlug: BrandSlug }) {
  const [consent, setConsent] = useState<'accepted' | 'essential' | null>('essential');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    captureUtmsFromUrl();
    setConsent(getAnalyticsConsent());
  }, []);

  useEffect(() => {
    if (consent !== 'accepted') return;
    apiFetchClient<{ config?: PublicMarketingConfig }>('/api/v1/marketing/config', {}, brandSlug).then((res) => {
      const cfg = res.ok ? res.data?.config : null;
      if (!cfg) return;

      if (cfg.ga4MeasurementId && /^G-[A-Z0-9]+$/i.test(cfg.ga4MeasurementId)) {
        injectScriptOnce(
          'agora-ga4-src',
          `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(cfg.ga4MeasurementId)}`
        );
        injectScriptOnce(
          'agora-ga4-init',
          '',
          `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${cfg.ga4MeasurementId}',{anonymize_ip:true});`
        );
      }

      if (cfg.metaPixelId && /^\d{8,20}$/.test(cfg.metaPixelId)) {
        injectScriptOnce(
          'agora-meta-pixel',
          '',
          `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${cfg.metaPixelId}');fbq('track','PageView');`
        );
      }

      if (cfg.tiktokPixelId && /^[A-Z0-9]{10,32}$/i.test(cfg.tiktokPixelId)) {
        injectScriptOnce(
          'agora-tiktok-pixel',
          '',
          `!function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"];ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.load=function(e,n){var i="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{};ttq._i[e]=[];ttq._i[e]._u=i;ttq._t=ttq._t||{};ttq._t[e]=+new Date;ttq._o=ttq._o||{};ttq._o[e]=n||{};var o=d.createElement("script");o.type="text/javascript";o.async=!0;o.src=i+"?sdkid="+e+"&lib="+t;var a=d.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};ttq.load('${cfg.tiktokPixelId}');ttq.page();}(window,document,'ttq');`
        );
      }
    });
  }, [consent, brandSlug]);

  if (!mounted || consent !== null) return null;

  return (
    <div
      role="dialog"
      aria-label="Preferências de privacidade"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-50 rounded-2xl p-4 agora-surface border shadow-2xl space-y-3"
      style={{ borderColor: 'var(--border-strong)' }}
    >
      <div className="flex items-start gap-2.5 text-xs">
        <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent)' }} />
        <p className="leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          Utilizamos cookies essenciais e, com o seu consentimento, métricas anónimas de campanha para melhorar o alcance das causas. Nunca partilhamos dados pessoais sensíveis.
        </p>
      </div>
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => {
            setAnalyticsConsent('essential');
            setConsent('essential');
          }}
          className="px-3.5 py-1.5 rounded-xl agora-elevated text-xs font-semibold cursor-pointer hover:opacity-90"
        >
          Apenas essenciais
        </button>
        <button
          type="button"
          onClick={() => {
            setAnalyticsConsent('accepted');
            setConsent('accepted');
          }}
          className="px-4 py-1.5 rounded-xl agora-btn-primary text-xs font-bold cursor-pointer"
        >
          Aceitar
        </button>
      </div>
    </div>
  );
}
