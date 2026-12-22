"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { QUOTE_STATUSES } from "@/components/admin/ui";
import { QUOTE_ROLES, guardAction, type ActionResult } from "@/lib/admin/auth";
import { getQuoteAdmin, markQuoteSentRow, saveQuotePricingRow, updateQuoteRow } from "@/lib/admin/datos";
import { buildQuotePdf } from "@/lib/cotizacion-pdf";
import { parsePricing } from "@/lib/cotizacion-precios";
import { buildQuoteReply } from "@/lib/cotizacion-respuesta";
import { getCompanyMailbox, isEmailConfigured, sendEmail } from "@/lib/email/enviar";
import { quoteReplyEmail } from "@/lib/email/plantillas";
import { getAdminDictionary, getAdminLang } from "@/lib/admin/textos";

const quoteUpdate = z.object({
  id: z.uuid(),
  status: z.enum(QUOTE_STATUSES),
  internal_notes: z
    .string()
    .trim()
    .max(4000)
    .transform((s) => (s === "" ? null : s)),
});

/** Cambia el estado y las notas internas de una cotización. */
export async function updateQuote(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const t = getAdminDictionary(await getAdminLang());
  const ctx = await guardAction(QUOTE_ROLES);
  if (!ctx) return { ok: false, error: t.common.noPermission };

  const parsed = quoteUpdate.safeParse({
    id: form.get("id"),
    status: form.get("status"),
    internal_notes: String(form.get("internal_notes") ?? ""),
  });
  if (!parsed.success) return { ok: false, error: t.common.error };

  const { id, status, internal_notes } = parsed.data;
  try {
    await updateQuoteRow(id, status, internal_notes, ctx.user.id);
  } catch {
    return { ok: false, error: t.common.error };
  }
  refresh();
  return { ok: true, message: t.common.saved };
}

/** Guarda moneda, precios y extras de la cotización (llegan como JSON en el campo "pricing"). */
export async function saveQuotePricing(id: string, _prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const t = getAdminDictionary(await getAdminLang());
  const ctx = await guardAction(QUOTE_ROLES);
  if (!ctx) return { ok: false, error: t.common.noPermission };
  if (!z.uuid().safeParse(id).success) return { ok: false, error: t.common.error };

  const raw = String(form.get("pricing") ?? "");
  if (raw.length > 50_000) return { ok: false, error: t.common.error };
  const quote = await getQuoteAdmin(id);
  const pricing = parsePricing(raw);
  if (!quote || !pricing) return { ok: false, error: t.common.error };
  // Solo precios de artículos que sí son de esta cotización.
  const ids = new Set(quote.quote_items.map((i) => i.id));
  pricing.items = Object.fromEntries(Object.entries(pricing.items).filter(([k]) => ids.has(k)));

  try {
    if (!(await saveQuotePricingRow(id, pricing, ctx.user.id))) return { ok: false, error: t.common.error };
  } catch {
    return { ok: false, error: t.common.error };
  }
  refresh();
  return { ok: true, message: t.common.saved };
}

/** Manda al cliente el correo con la cotización en PDF, con copia al buzón de ventas y a quien la envía. */
export async function sendQuotePdf(id: string): Promise<ActionResult> {
  const t = getAdminDictionary(await getAdminLang());
  const ctx = await guardAction(QUOTE_ROLES);
  if (!ctx) return { ok: false, error: t.common.noPermission };
  if (!isEmailConfigured()) return { ok: false, error: t.pricing.emailOff };
  if (!z.uuid().safeParse(id).success) return { ok: false, error: t.common.error };
  const q = await getQuoteAdmin(id);
  if (!q) return { ok: false, error: t.common.error };

  const lang = q.locale === "en" ? "en" : "es";
  const pdf = await buildQuotePdf({ ...q, items: q.quote_items }, lang);
  const company = getCompanyMailbox();
  const reply = buildQuoteReply({ ...q, items: q.quote_items }, lang, { name: ctx.user.name || ctx.user.email, mailbox: company }, true);
  const email = quoteReplyEmail(lang, q.folio, reply);
  // Respuestas al buzón de ventas; copia a ese buzón (el envío por SMTP no guarda copia
  // en «Enviados») y a quien lo manda desde el panel.
  const cc = [...new Set([company, ctx.user.email.toLowerCase()].filter((e): e is string => !!e))].filter((e) => e !== q.email.toLowerCase());
  const sent = await sendEmail(
    {
      to: [q.email],
      cc,
      replyTo: company ?? ctx.user.email,
      ...email,
      attachments: [{ filename: `${lang === "es" ? "Cotizacion" : "Quote"}-${q.folio}.pdf`.replace(/[^\w.-]/g, "_"), content: pdf, contentType: "application/pdf" }],
    },
    "cotización en PDF",
  );
  if (!sent) return { ok: false, error: t.pricing.sendError };
  await markQuoteSentRow(id, ctx.user.id);
  refresh();
  return { ok: true, message: t.pricing.sent.replace("{email}", q.email) };
}
