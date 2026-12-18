/*
 * Límite básico de envíos por IP, en memoria del servidor.
 * Sirve mientras hay un solo servidor; en la fase de cotizaciones se suma
 * Cloudflare Turnstile y el conteo pasa a la base de datos.
 */
const hits = new Map<string, number[]>();

export function isRateLimited(key: string, max = 5, windowMs = 10 * 60 * 1000) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  return false;
}

export function clientKey(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}

/** Para el inicio de sesión: solo cuentan los intentos fallidos. */
export function tooManyFailures(key: string, max: number, windowMs: number) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  hits.set(key, recent);
  return recent.length >= max;
}

export function recordFailure(key: string) {
  hits.set(key, [...(hits.get(key) ?? []), Date.now()]);
}
