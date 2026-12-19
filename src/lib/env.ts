/**
 * Runtime-safe environment helpers.
 * No secret values are ever exposed to client bundles.
 */
export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (raw && /^https?:\/\//i.test(raw)) {
    return raw.replace(/\/+$/, '');
  }
  return 'https://gaurav-kumar-portfolio.vercel.app';
}

export function isDevMode(): boolean {
  return process.env.NODE_ENV !== 'production';
}
