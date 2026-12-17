import "server-only";

/*
 * Cloudflare Turnstile: comprueba en el servidor que el formulario lo llenó una persona.
 * - TURNSTILE_SECRET_KEY: clave secreta del widget. Sin ella no se exige la verificación
 *   (para poder trabajar antes de crear el widget), y se avisa en el registro.
 * - NEXT_PUBLIC_TURNSTILE_SITE_KEY: clave pública que usa el formulario.
 */

export const isTurnstileConfigured = () => Boolean(process.env.TURNSTILE_SECRET_KEY);

let warned = false;

export async function verifyTurnstile(token: string | undefined, ip: string | null): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    if (!warned) {
      console.warn("[turnstile] sin TURNSTILE_SECRET_KEY: los formularios no tienen verificación anti-spam");
      warned = true;
    }
    return true;
  }
  if (!token) return false;

  const body = new URLSearchParams({ secret, response: token });
  if (ip && ip !== "local") body.set("remoteip", ip);
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
      signal: AbortSignal.timeout(8_000),
    });
    const data = (await res.json()) as { success?: boolean; "error-codes"?: string[] };
    if (!data.success) console.info(`[turnstile] rechazado: ${(data["error-codes"] ?? []).join(", ")}`);
    return data.success === true;
  } catch (error) {
    // Si Cloudflare no responde no se puede comprobar: se rechaza y el cliente puede reintentar.
    console.error(`[turnstile] ${error instanceof Error ? error.message : "error"}`);
    return false;
  }
}
