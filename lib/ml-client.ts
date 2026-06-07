/**
 * Validated ML service client — prevents SSRF by enforcing an allowlist
 * of trusted origins for the ML_SERVICE_URL env variable.
 */
const ALLOWED_ORIGINS = [
  'http://localhost:8000',
  'http://127.0.0.1:8000',
  ...(process.env.ML_SERVICE_ALLOWED_ORIGINS?.split(',').map((s) => s.trim()) ?? []),
];

function getValidatedMlUrl(path: string): string {
  const base = process.env.ML_SERVICE_URL ?? 'http://localhost:8000';
  const { origin } = new URL(base); // throws if malformed
  if (!ALLOWED_ORIGINS.includes(origin)) {
    throw new Error(`ML_SERVICE_URL origin "${origin}" is not in the allowlist.`);
  }
  return `${base}${path}`;
}

export async function mlFetch(path: string, init?: RequestInit): Promise<Response> {
  const url = getValidatedMlUrl(path);
  return fetch(url, init);
}
