import "server-only";
import { getNotifyEmailsSetting, listUsers } from "@/lib/admin/datos";
import { isMysqlConfigured } from "@/lib/db/mysql";
import nodemailer, { type Transporter } from "nodemailer";
import { mergeRecipients } from "./destinatarios";
import { companyMailbox, emailFrom, emailMethod, messageId, smtpConfig } from "./transporte";

/*
 * Envío de correos:
 * - SMTP con el correo de Hostinger (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS), o
 * - Resend por su API HTTP (RESEND_API_KEY), como en la versión de Vercel.
 * Sin ninguno no se envía nada (el sitio sigue funcionando).
 * EMAIL_FROM: remitente. Con SMTP debe ser el buzón de SMTP_USER o un alias suyo.
 * RESEND_API_URL: solo para pruebas (un servidor local que imita a Resend).
 */

export const isEmailConfigured = () => emailMethod(process.env) !== null;
export const getEmailMethod = () => emailMethod(process.env);
export const getEmailFrom = () => emailFrom(process.env);
export const getCompanyMailbox = () => companyMailbox(process.env);

const g = globalThis as unknown as { __pmseSmtp?: Transporter };

function smtp(): Transporter | null {
  const config = smtpConfig(process.env);
  if (!config) return null;
  g.__pmseSmtp ??= nodemailer.createTransport({
    ...config,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
  return g.__pmseSmtp;
}

export interface Email {
  to: string[];
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  /** Copia visible (por ejemplo, a quien envía la cotización). */
  cc?: string[];
  /** Archivos adjuntos (el PDF de la cotización). */
  attachments?: { filename: string; content: Uint8Array; contentType: string }[];
  /** Evita duplicados si el mismo aviso se intenta enviar dos veces. */
  idempotencyKey?: string;
}

/** Envía un correo. Devuelve false si no se pudo (nunca lanza error). */
export async function sendEmail(email: Email, label: string): Promise<boolean> {
  if (email.to.length === 0) return false;
  const method = getEmailMethod();
  if (method === "smtp") return sendSmtp(email, label);
  if (method === "resend") return sendResend(email, label);
  return false;
}

async function sendSmtp(email: Email, label: string): Promise<boolean> {
  const transport = smtp();
  if (!transport) return false;
  const from = getEmailFrom();
  try {
    await transport.sendMail({
      from,
      to: email.to,
      subject: email.subject,
      html: email.html,
      text: email.text,
      ...(email.replyTo ? { replyTo: email.replyTo } : {}),
      ...(email.cc?.length ? { cc: email.cc } : {}),
      ...(email.attachments?.length
        ? { attachments: email.attachments.map((a) => ({ filename: a.filename, content: Buffer.from(a.content), contentType: a.contentType })) }
        : {}),
      ...(email.idempotencyKey ? { messageId: messageId(email.idempotencyKey, from) } : {}),
    });
    return true;
  } catch (error) {
    // Sin datos personales en el registro: solo qué correo falló y por qué.
    const e = error as { code?: string; responseCode?: number; message?: string };
    console.error(`[correo] ${label}: SMTP ${e.code ?? ""} ${e.responseCode ?? ""} ${(e.message ?? "error").slice(0, 200)}`);
    return false;
  }
}

async function sendResend(email: Email, label: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;

  try {
    const res = await fetch(`${process.env.RESEND_API_URL || "https://api.resend.com"}/emails`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        ...(email.idempotencyKey ? { "Idempotency-Key": email.idempotencyKey } : {}),
      },
      body: JSON.stringify({
        from: getEmailFrom(),
        to: email.to,
        subject: email.subject,
        html: email.html,
        text: email.text,
        ...(email.replyTo ? { reply_to: email.replyTo } : {}),
        ...(email.cc?.length ? { cc: email.cc } : {}),
        ...(email.attachments?.length
          ? { attachments: email.attachments.map((a) => ({ filename: a.filename, content: Buffer.from(a.content).toString("base64") })) }
          : {}),
      }),
      signal: AbortSignal.timeout(email.attachments?.length ? 30_000 : 10_000),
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

/**
 * Quién recibe los avisos de cotizaciones y contacto: todos los administradores
 * y gerentes con acceso, más los correos extra de Panel → Ajustes, sin repetir.
 */
/**
 * A quién llegan los avisos de cotización y contacto: al buzón de ventas (sales@) y a los
 * correos extra de Ajustes. Solo si no hay buzón configurado se usan las cuentas del panel.
 */
export async function getNotifyEmails(): Promise<string[]> {
  const mailbox = getCompanyMailbox();
  if (!isMysqlConfigured) return mailbox ? [mailbox] : [];
  try {
    const extra = await getNotifyEmailsSetting();
    if (mailbox) return mergeRecipients([mailbox], extra);
    const users = await listUsers();
    const staff = users.filter((u) => u.role !== null).map((u) => u.email);
    return mergeRecipients(staff, extra);
  } catch (err) {
    console.error("[correo] no se pudieron leer los destinatarios", err instanceof Error ? err.message : err);
    return [];
  }
}
