"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { ADMIN_ROLES, guardAction, type ActionResult } from "@/lib/admin/auth";
import { saveNotifyEmailsSetting } from "@/lib/admin/datos";
import { getAdminDictionary, getAdminLang } from "@/lib/admin/textos";
import { getCompanyMailbox, getEmailFrom, getNotifyEmails, isEmailConfigured, sendEmail } from "@/lib/email/enviar";
import { testEmail } from "@/lib/email/plantillas";

const emails = z
  .string()
  .transform((s) => [...new Set(s.split(/[\s,;]+/).map((x) => x.trim().toLowerCase()).filter(Boolean))])
  .pipe(z.array(z.email().max(200)).max(10));

/** Guarda los correos que reciben los avisos de cotizaciones y contacto. Solo admin. */
export async function saveNotifyEmails(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const t = getAdminDictionary(await getAdminLang());
  const ctx = await guardAction(ADMIN_ROLES);
  if (!ctx) return { ok: false, error: t.common.noPermission };

  const parsed = emails.safeParse(String(form.get("notify_emails") ?? ""));
  if (!parsed.success) return { ok: false, error: t.settings.invalidEmails };

  try {
    await saveNotifyEmailsSetting(parsed.data, ctx.user.id);
  } catch {
    return { ok: false, error: t.common.error };
  }
  refresh();
  return { ok: true, message: t.common.saved };
}

/** Manda un correo de prueba a los destinatarios guardados. */
export async function sendTestEmail(): Promise<ActionResult> {
  const t = getAdminDictionary(await getAdminLang());
  const ctx = await guardAction(ADMIN_ROLES);
  if (!ctx) return { ok: false, error: t.common.noPermission };
  if (!isEmailConfigured()) return { ok: false, error: t.settings.noResend };

  const to = await getNotifyEmails();
  if (to.length === 0) return { ok: false, error: t.settings.noRecipients };

  // Sale del buzón de la empresa y las respuestas van a ese mismo buzón.
  const email = testEmail({ subject: t.settings.testSubject, body: t.settings.testBody, from: getEmailFrom(), requestedBy: ctx.user.name || ctx.user.email });
  const company = getCompanyMailbox();
  const ok = await sendEmail({ ...email, to, ...(company ? { replyTo: company } : {}) }, "prueba");
  return ok ? { ok: true, message: t.settings.testSent } : { ok: false, error: t.settings.testFailed };
}
