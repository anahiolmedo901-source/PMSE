import "server-only";
import { createServiceClient } from "@/lib/supabase/server";

/*
 * Envío de correos con Resend (https://resend.com), por su API HTTP.
 * - RESEND_API_KEY: sin ella no se envía nada (el sitio sigue funcionando).
 * - EMAIL_FROM: remitente. Mientras no haya dominio verificado en Resend se usa
 *   onboarding@resend.dev, que solo puede enviar al correo de la cuenta de Resend.
 * - RESEND_API_URL: solo para pruebas (un servidor local que imita a Resend).
 */

const DEFAULT_FROM = "PMSE <onboarding@resend.dev>";

export const isEmailConfigured = () => Boolean(process.env.RESEND_API_KEY);

export interface Email {
  to: string[];
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  /** Evita duplicados si el mismo aviso se intenta enviar dos veces. */
  idempotencyKey?: string;
}

/** Envía un correo. Devuelve false si no se pudo (nunca lanza error). */
export async function sendEmail(email: Email, label: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key || email.to.length === 0) return false;

  try {
    const res = await fetch(`${process.env.RESEND_API_URL || "https://api.resend.com"}/emails`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        ...(email.idempotencyKey ? { "Idempotency-Key": email.idempotencyKey } : {}),
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || DEFAULT_FROM,
        to: email.to,
        subject: email.subject,
        html: email.html,
        text: email.text,
        ...(email.replyTo ? { reply_to: email.replyTo } : {}),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      // Sin datos personales en el registro: solo qué correo falló y por qué.
      const detail = await res.text().catch(() => "");
      console.error(`[correo] ${label}: Resend respondió ${res.status} ${detail.slice(0, 200)}`);
      return false;
    }
    return true;
  } catch (error) {
    console.error(`[correo] ${label}: ${error instanceof Error ? error.message : "error"}`);
    return false;
  }
}

/** Correos que reciben los avisos (Panel → Ajustes). */
export async function getNotifyEmails(): Promise<string[]> {
  const db = createServiceClient();
  if (!db) return [];
  const { data, error } = await db.from("site_settings").select("notify_emails").maybeSingle();
  if (error) {
    console.error(`[correo] no se pudieron leer los destinatarios: ${error.message}`);
    return [];
  }
  return (data?.notify_emails as string[] | undefined) ?? [];
}
