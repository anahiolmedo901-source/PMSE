"use server";

import { z } from "zod";
import { QUOTE_ROLES, guardAction, type ActionResult } from "@/lib/admin/auth";
import { logChange } from "@/lib/admin/datos";
import { getAdminDictionary, getAdminLang } from "@/lib/admin/textos";
import { getCompanyMailbox, getEmailFrom, isEmailConfigured, sendEmail } from "@/lib/email/enviar";
import { customMessageEmail } from "@/lib/email/plantillas";
import { isRateLimited } from "@/lib/rate-limit";

/** Lista de correos separados por coma, punto y coma o salto de línea; sin repetir. */
const emailList = (max: number) =>
  z
    .string()
    .max(2000)
    .transform((v) => [...new Set(v.split(/[,;\s]+/).map((e) => e.trim().toLowerCase()).filter(Boolean))])
    .pipe(z.array(z.email().max(200)).max(max));

const messageSchema = z.object({
  to: emailList(10).refine((list) => list.length > 0),
  cc: emailList(10),
  subject: z.string().trim().min(1).max(200),
  message: z.string().trim().min(1).max(10_000),
  lang: z.enum(["es", "en"]),
  copyMe: z.boolean(),
});

/** Manda un mensaje libre desde el buzón de la empresa (Panel → Correo). */
export async function sendCustomMessage(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const t = getAdminDictionary(await getAdminLang());
  const ctx = await guardAction(QUOTE_ROLES);
  if (!ctx) return { ok: false, error: t.common.noPermission };
  if (!isEmailConfigured()) return { ok: false, error: t.mail.emailOff };

  const parsed = messageSchema.safeParse({
    to: String(form.get("to") ?? ""),
    cc: String(form.get("cc") ?? ""),
    subject: String(form.get("subject") ?? ""),
    message: String(form.get("message") ?? ""),
    lang: form.get("lang") === "en" ? "en" : "es",
    copyMe: form.get("copyMe") === "on",
  });
  if (!parsed.success) return { ok: false, error: t.mail.invalid };
  // Freno por si alguien usa una sesión robada para mandar spam desde el dominio.
  if (isRateLimited(`correo:${ctx.user.id}`, 30, 60 * 60 * 1000)) return { ok: false, error: t.mail.tooMany };

  const d = parsed.data;
  const company = getCompanyMailbox();
  // Copia al buzón de ventas (el envío por SMTP no queda en «Enviados») y, si se pidió, a quien escribe.
  const cc = [...new Set([...d.cc, company, d.copyMe ? ctx.user.email.toLowerCase() : null].filter((e): e is string => !!e))].filter(
    (e) => !d.to.includes(e),
  );
  const tLang = getAdminDictionary(d.lang);
  const email = customMessageEmail({
    lang: d.lang,
    subject: d.subject,
    message: d.message,
    senderName: ctx.user.name || ctx.user.email,
    team: tLang.mail.signatureTeam,
    mailbox: company,
  });
  const sent = await sendEmail({ ...email, to: d.to, cc, replyTo: company ?? ctx.user.email }, "mensaje del panel");
  if (!sent) return { ok: false, error: t.mail.sendError };
  await logChange(ctx.user.id, "insert", "email", d.to.join(", ").slice(0, 100), { to: d.to, cc, subject: email.subject, from: getEmailFrom() });
  return { ok: true, message: t.mail.sent.replace("{to}", d.to.join(", ")) };
}
