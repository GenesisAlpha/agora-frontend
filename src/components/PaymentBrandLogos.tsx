'use client';

/**
 * Official inline SVG payment method marks (zero external CDN dependency).
 * - PIX: official geometric cyan/teal diamond mark
 * - Visa, Mastercard, Apple Pay, Google Pay: crisp vector marks adapted for buttons
 */

export function PixLogo({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M17.24 15.86a2.32 2.32 0 0 1-1.64-.68l-2.37-2.37a.72.72 0 0 0-1.02 0l-2.38 2.38a2.32 2.32 0 0 1-1.64.68H7.7l3 3a2.84 2.84 0 0 0 4.02 0l3.01-3.01h-.49ZM8.19 8.13c.62 0 1.2.24 1.64.68l2.38 2.38c.28.28.74.28 1.02 0l2.37-2.37a2.32 2.32 0 0 1 1.64-.68h.49l-3.01-3.01a2.84 2.84 0 0 0-4.02 0l-3 3h.49Z"
        fill="#32BCAD"
      />
      <path
        d="m19.01 9.41-1.82-1.82a.44.44 0 0 1-.12-.02h-.83a1.47 1.47 0 0 0-1.04.43l-2.37 2.37a1.57 1.57 0 0 1-2.22 0L8.23 8a1.47 1.47 0 0 0-1.04-.43h-.83a.44.44 0 0 1-.12.02L4.42 9.41a2.84 2.84 0 0 0 0 4.02l1.82 1.82c.04.01.08.02.12.02h.83c.39 0 .77-.15 1.04-.43l2.38-2.38a1.57 1.57 0 0 1 2.22 0l2.37 2.37c.28.28.65.43 1.04.43h.83c.04 0 .08-.01.12-.02l1.82-1.82a2.84 2.84 0 0 0 0-4.02Z"
        fill="#32BCAD"
      />
    </svg>
  );
}

export function VisaLogo({ className = 'h-3.5 w-auto' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 16" fill="none" className={className} aria-label="Visa">
      <rect width="48" height="16" rx="3" fill="#1A1F71" />
      <text
        x="24"
        y="11.5"
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontWeight="800"
        fontStyle="italic"
        fontSize="9.5"
        letterSpacing="0.5"
      >
        VISA
      </text>
    </svg>
  );
}

export function MastercardLogo({ className = 'h-3.5 w-auto' }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 18" fill="none" className={className} aria-label="Mastercard">
      <circle cx="10.5" cy="9" r="6.5" fill="#EB001B" />
      <circle cx="17.5" cy="9" r="6.5" fill="#F79E1B" fillOpacity="0.9" />
    </svg>
  );
}

export function ApplePayLogo({ className = 'h-3.5 w-auto' }: { className?: string }) {
  return (
    <svg viewBox="0 0 46 18" fill="none" className={className} aria-label="Apple Pay">
      <rect width="46" height="18" rx="3.5" fill="#000000" stroke="rgba(255,255,255,0.22)" strokeWidth="0.75" />
      <text
        x="23"
        y="12.2"
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontWeight="600"
        fontSize="8.5"
      >
         Pay
      </text>
    </svg>
  );
}

export function GooglePayLogo({ className = 'h-3.5 w-auto' }: { className?: string }) {
  return (
    <svg viewBox="0 0 46 18" fill="none" className={className} aria-label="Google Pay">
      <rect width="46" height="18" rx="3.5" fill="#FFFFFF" stroke="rgba(15,23,42,0.16)" strokeWidth="0.75" />
      <text
        x="15.5"
        y="12.2"
        textAnchor="middle"
        fill="#4285F4"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontWeight="800"
        fontSize="9"
      >
        G
      </text>
      <text
        x="29.5"
        y="12.2"
        textAnchor="middle"
        fill="#3C4043"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontWeight="600"
        fontSize="8.5"
      >
        Pay
      </text>
    </svg>
  );
}

export function InternationalPaymentMarks({ compact = false }: { compact?: boolean }) {
  const h = compact ? 'h-3.5 w-auto' : 'h-4 w-auto';
  return (
    <span className="inline-flex items-center gap-1 shrink-0">
      <VisaLogo className={h} />
      <MastercardLogo className={h} />
      <ApplePayLogo className={h} />
      <GooglePayLogo className={h} />
    </span>
  );
}
