'use client';

export interface UtmParams {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
}

const UTM_STORAGE_KEY = 'agora_utm_params';
const CONSENT_KEY = 'agora_analytics_consent';

export function captureUtmsFromUrl(): UtmParams {
  if (typeof window === 'undefined') return {};
  const sp = new URLSearchParams(window.location.search);
  const keys: (keyof UtmParams)[] = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
  const found: UtmParams = {};
  let any = false;
  for (const k of keys) {
    const v = sp.get(k)?.trim();
    if (v) {
      found[k] = v.slice(0, 120);
      any = true;
    }
  }
  if (any) {
    try {
      window.sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(found));
    } catch {
      // ignore storage errors
    }
    return found;
  }
  return getStoredUtms();
}

export function getStoredUtms(): UtmParams {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.sessionStorage.getItem(UTM_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as UtmParams) : {};
  } catch {
    return {};
  }
}

export function createDedupEventId(prefix = 'evt'): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`;
}

export function getAnalyticsConsent(): 'accepted' | 'essential' | null {
  if (typeof window === 'undefined') return null;
  const v = window.localStorage.getItem(CONSENT_KEY);
  return v === 'accepted' || v === 'essential' ? v : null;
}

export function setAnalyticsConsent(choice: 'accepted' | 'essential'): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(CONSENT_KEY, choice);
}

/**
 * Emit deduplicated Purchase conversion ONLY after confirmed payment status.
 * Strictly zero sensitive PII (no CPF, no email, no document).
 */
export function emitConfirmedPurchaseEvent(params: {
  dedupEventId: string;
  valueMinor: number;
  currency: string;
  contentId: string;
  contentType: 'digital_product' | 'campaign_contribution';
}) {
  if (typeof window === 'undefined') return;
  if (getAnalyticsConsent() !== 'accepted') return;

  const value = Number((params.valueMinor / 100).toFixed(2));
  const currency = (params.currency || 'BRL').toUpperCase();
  const w = window as any;

  if (typeof w.fbq === 'function') {
    w.fbq(
      'track',
      'Purchase',
      { value, currency, content_ids: [params.contentId], content_type: params.contentType },
      { eventID: params.dedupEventId }
    );
  }
  if (typeof w.ttq?.track === 'function') {
    w.ttq.track('CompletePayment', {
      value,
      currency,
      content_id: params.contentId,
      event_id: params.dedupEventId,
    });
  }
  if (typeof w.gtag === 'function') {
    w.gtag('event', 'purchase', {
      transaction_id: params.dedupEventId,
      value,
      currency,
      items: [{ item_id: params.contentId, item_category: params.contentType, price: value, quantity: 1 }],
    });
  }
}
