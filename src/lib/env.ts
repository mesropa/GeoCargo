const DEFAULT_DEV_SITE_URL = 'http://localhost:3000';

function normalizeSiteUrl(value: string | undefined): string {
  const trimmed = value?.trim();
  if (!trimmed) return '';
  return trimmed.replace(/\/+$/, '');
}

function isLocalhostUrl(url: string): boolean {
  return /localhost|127\.0\.0\.1/i.test(url);
}

export function getSiteUrl(): string {
  const explicit = normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);
  if (explicit) {
    if (process.env.NODE_ENV === 'production' && isLocalhostUrl(explicit)) return '';
    return explicit;
  }

  const vercel = normalizeSiteUrl(process.env.VERCEL_URL);
  if (vercel) {
    return vercel.startsWith('http') ? vercel : `https://${vercel}`;
  }

  if (typeof window !== 'undefined') {
    const origin = normalizeSiteUrl(window.location.origin);
    if (origin) {
      if (process.env.NODE_ENV === 'production' && isLocalhostUrl(origin)) return '';
      return origin;
    }
  }

  if (process.env.NODE_ENV === 'production') {
    return '';
  }

  return DEFAULT_DEV_SITE_URL;
}

export function buildAuthCallbackUrl(nextPath: string): string {
  const base = getSiteUrl();
  const callbackPath = `/auth/callback?next=${encodeURIComponent(nextPath)}`;
  if (!base) return callbackPath;
  return `${base}${callbackPath}`;
}

export function isProduction(): boolean {
  return process.env.NODE_ENV === 'production';
}
