/*
 * Límite básico de intentos, en memoria del servidor (sirve con un solo servidor,
 * como en Hostinger). Los formularios públicos además pasan por Cloudflare Turnstile.
 */
const hits = new Map<string, number[]>();
const MAX_KEYS = 10_000;
const MAX_WINDOW = 60 * 60 * 1000;

/** Si alguien manda miles de claves distintas, se borran las que ya no cuentan. */
function prune(now: number) {
  if (hits.size < MAX_KEYS) return;
  for (const [key, times] of hits) {
    if (times.every((t) => now - t >= MAX_WINDOW)) hits.delete(key);
  }
  if (hits.size >= MAX_KEYS) hits.clear();
}

export function isRateLimited(key: string, max = 5, windowMs = 10 * 60 * 1000) {
  const now = Date.now();
  prune(now);
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  return false;
}

/**
 * IP del visitante. En X-Forwarded-For el visitante puede escribir lo que quiera al
 * principio; la última dirección la agrega el proxy del hosting, así que es la confiable.
 */
export function clientIp(headers: Headers) {
  const forwarded = headers.get("x-forwarded-for")?.split(",").map((s) => s.trim()).filter(Boolean) ?? [];
  return forwarded.at(-1) || headers.get("x-real-ip")?.trim() || "local";
}

export function clientKey(request: Request) {
  return clientIp(request.headers);
}

/** Para el inicio de sesión: solo cuentan los intentos fallidos. */
export function tooManyFailures(key: string, max: number, windowMs: number) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  hits.set(key, recent);
  return recent.length >= max;
}

export function recordFailure(key: string) {
  prune(Date.now());
  hits.set(key, [...(hits.get(key) ?? []), Date.now()]);
}
