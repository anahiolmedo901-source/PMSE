/*
 * Cómo se envían los correos, según las variables del servidor. Sin dependencias,
 * para poder probarlo solo.
 *
 * - SMTP (versión Hostinger): SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS.
 *   Hostinger: smtp.hostinger.com, puerto 465 (SSL). El remitente (EMAIL_FROM) debe
 *   ser el mismo buzón de SMTP_USER o un alias suyo.
 * - Resend (versión Vercel): RESEND_API_KEY.
 * Si están las dos, se usa SMTP.
 */

export type EmailEnv = Record<string, string | undefined>;

export interface SmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  auth?: { user: string; pass: string };
}

export function emailMethod(env: EmailEnv): "smtp" | "resend" | null {
  if (env.SMTP_HOST) return "smtp";
  if (env.RESEND_API_KEY) return "resend";
  return null;
}

/** 465 = SSL desde el inicio; 587 (u otro) = STARTTLS si el servidor lo ofrece. */
export function smtpConfig(env: EmailEnv): SmtpConfig | null {
  const host = env.SMTP_HOST?.trim();
  if (!host) return null;
  const port = Number(env.SMTP_PORT) || 465;
  const secure = env.SMTP_SECURE ? env.SMTP_SECURE === "true" : port === 465;
  const user = env.SMTP_USER?.trim();
  return { host, port, secure, ...(user ? { auth: { user, pass: env.SMTP_PASS ?? "" } } : {}) };
}

/** Remitente: EMAIL_FROM, o el buzón de SMTP con el nombre PMSE. */
export function emailFrom(env: EmailEnv): string {
  const smtpUser = emailMethod(env) === "smtp" ? env.SMTP_USER?.trim() : undefined;
  // El remitente de prueba de Resend no sirve por SMTP: el servidor lo rechazaría.
  if (env.EMAIL_FROM && !(smtpUser && env.EMAIL_FROM.includes("@resend.dev"))) return env.EMAIL_FROM;
  if (smtpUser) return `PMSE <${smtpUser}>`;
  return "PMSE <onboarding@resend.dev>";
}

/**
 * Buzón de la empresa (por ejemplo sales@pmseequipment.com): la dirección del remitente.
 * Las respuestas de los clientes van ahí, para que toda la conversación quede en ese buzón.
 * Null si no hay correo configurado o si es el remitente de prueba de Resend.
 */
export function companyMailbox(env: EmailEnv): string | null {
  if (!emailMethod(env)) return null;
  const from = emailFrom(env);
  const address = (/<([^>]+)>/.exec(from)?.[1] ?? from).trim().toLowerCase();
  if (!address.includes("@") || address.endsWith("@resend.dev")) return null;
  return address;
}

/** Identificador fijo del mensaje a partir de la clave (ayuda a evitar duplicados). */
export function messageId(key: string, from: string): string {
  const domain = /@([^>\s]+)/.exec(from)?.[1] ?? "pmse.local";
  return `<${key.replace(/[^\w.-]/g, "-")}@${domain}>`;
}
