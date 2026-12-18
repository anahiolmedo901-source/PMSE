import { createHash, randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from "node:crypto";

/*
 * Contraseñas y códigos de un solo uso del panel. Solo usa node:crypto (sin librerías
 * extra) y no importa nada con "@/", para que los scripts de la terminal también lo usen.
 *
 * Contraseña guardada: "scrypt$N$r$p$sal$huella" (sal y huella en base64url).
 * scrypt es el método que Node trae para guardar contraseñas: lento a propósito
 * para que adivinarlas cueste mucho.
 */

const N = 16384;
const R = 8;
const P = 1;
const KEY_LEN = 64;

function derive(password: string, salt: Buffer, opts: ScryptOptions): Promise<Buffer> {
  return new Promise((resolve, reject) =>
    scrypt(password.normalize("NFKC"), salt, KEY_LEN, { ...opts, maxmem: 64 * 1024 * 1024 }, (err, key) =>
      err ? reject(err) : resolve(key),
    ),
  );
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await derive(password, salt, { N, r: R, p: P });
  return ["scrypt", N, R, P, salt.toString("base64url"), key.toString("base64url")].join("$");
}

export async function verifyPassword(password: string, stored: string | null | undefined): Promise<boolean> {
  if (!stored) return false;
  const [kind, n, r, p, salt, hash] = stored.split("$");
  if (kind !== "scrypt" || !salt || !hash) return false;
  const expected = Buffer.from(hash, "base64url");
  const key = await derive(password, Buffer.from(salt, "base64url"), { N: Number(n), r: Number(r), p: Number(p) });
  return key.length === expected.length && timingSafeEqual(key, expected);
}

/** Reglas de contraseña del panel. */
export const PASSWORD_MIN = 10;
export const PASSWORD_MAX = 200;

/** Código al azar para la cookie de sesión o un enlace de un solo uso. */
export function newToken(): string {
  return randomBytes(32).toString("base64url");
}

/** Lo que se guarda en la base: la huella del código, nunca el código. */
export function tokenHash(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** Cuánto duran las sesiones y los enlaces. */
export const SESSION_DAYS = 14;
export const LINK_HOURS = 1;
export const INVITE_HOURS = 72;
