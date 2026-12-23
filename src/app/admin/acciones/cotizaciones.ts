"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { QUOTE_STATUSES } from "@/components/admin/ui";
import { ADMIN_ROLES, QUOTE_ROLES, guardAction, type ActionResult } from "@/lib/admin/auth";
import { deleteQuoteRow, getQuoteAdmin, logChange, updateQuoteFullRow, markQuoteSentRow, saveQuotePricingRow, updateQuoteRow } from "@/lib/admin/datos";
import { listProducts } from "@/lib/catalog";
import { saveQuoteMysql } from "@/lib/db/cotizaciones-mysql";
import { joinPhone } from "@/lib/telefono";
import { clientTypes } from "@/lib/validation";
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

const qty = z.number().int().min(1).max(99);
const itemId = z.uuid().optional();
const manualItem = z.union([
  z.object({ id: itemId, slug: z.string().trim().min(1).max(120), qty }),
  z.object({ id: itemId, name: z.string().trim().min(2).max(255), sku: z.string().trim().max(60).optional().default(""), qty }),
]);

const manualQuote = z
  .object({
    name: z.string().trim().min(2).max(120),
    company: z.string().trim().min(2).max(160),
    clientType: z.enum(clientTypes),
    phone: z.union([z.literal(""), z.string().trim().regex(/^[0-9+()\-.\s]{7,30}$/)]),
    email: z.union([z.literal(""), z.email().max(200)]),
    locale: z.enum(["es", "en"]),
    notes: z.string().trim().max(2000),
    items: z.array(manualItem).min(1).max(50),
  })
  // Al menos una forma de contacto.
  .refine((d) => d.phone !== "" || d.email !== "", { path: ["phone"] });

type Dict = ReturnType<typeof getAdminDictionary>;
type ManualRow = { id?: string; slug: string | null; name: string; sku: string | null; qty: number; keepProduct?: boolean };

/**
 * Lee y valida el formulario de captura/edición. Los equipos del catálogo toman nombre y SKU del
 * catálogo; uno que ya estaba en la cotización y dejó de publicarse se conserva (`keepProduct`).
 */
async function readManualForm(form: FormData, t: Dict, existingIds: Set<string>) {
  let items: unknown;
  try {
    items = JSON.parse(String(form.get("items") ?? "[]"));
  } catch {
    items = [];
  }
  const parsed = manualQuote.safeParse({
    name: form.get("name") ?? "",
    company: form.get("company") ?? "",
    clientType: form.get("clientType") ?? "",
    phone: joinPhone(String(form.get("phoneCountry") ?? ""), String(form.get("phone") ?? "")),
    email: String(form.get("email") ?? "").trim().toLowerCase(),
    locale: form.get("locale") ?? "es",
    notes: String(form.get("notes") ?? ""),
    items,
  });
  if (!parsed.success) {
    const fields = [...new Set(parsed.error.issues.map((i) => String(i.path[0])))];
    return { error: { ok: false, error: fields.includes("items") ? t.quotes.manualNoItems : t.quotes.manualInvalid, fields } as ActionResult };
  }
  const d = parsed.data;
  const catalog = await listProducts();
  const rows: ManualRow[] = [];
  for (const item of d.items) {
    // Un id que no es de esta cotización se trata como equipo nuevo.
    const id = item.id && existingIds.has(item.id) ? item.id : undefined;
    if ("slug" in item) {
      const product = catalog.find((p) => p.slug === item.slug);
      if (product) rows.push({ id, slug: product.slug, name: product.es.name, sku: product.sku, qty: item.qty });
      else if (id) rows.push({ id, slug: item.slug, name: "", sku: null, qty: item.qty, keepProduct: true });
      else return { error: { ok: false, error: t.quotes.manualNoItems, fields: ["items"] } as ActionResult };
    } else rows.push({ id, slug: null, name: item.name, sku: item.sku || null, qty: item.qty });
  }
  return { data: { ...d, rows } };
}

/** Captura en el panel una solicitud que llegó por fuera del sitio (teléfono, visita, correo). */
export async function createManualQuote(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const t = getAdminDictionary(await getAdminLang());
  const ctx = await guardAction(QUOTE_ROLES);
  if (!ctx) return { ok: false, error: t.common.noPermission };

  const read = await readManualForm(form, t, new Set());
  if (read.error) return read.error;
  const d = read.data;

  let created: { id: string; folio: string };
  try {
    created = await saveQuoteMysql({
      name: d.name,
      company: d.company,
      clientType: d.clientType,
      email: d.email,
      phone: d.phone,
      notes: d.notes || null,
      locale: d.locale,
      items: d.rows.map(({ slug, name, sku, qty }) => ({ slug, name, sku, qty })),
      internalNotes: t.quotes.manualNote.replace("{name}", ctx.user.name || ctx.user.email),
    });
  } catch (err) {
    console.error("[cotizacion] no se pudo capturar", err instanceof Error ? err.message : err);
    return { ok: false, error: t.common.error };
  }
  await logChange(ctx.user.id, "insert", "quote_requests", created.id, { folio: created.folio, manual: true });
  redirect(`/admin/cotizaciones/${created.id}?creada=1`);
}

/** Edita los datos del cliente y los equipos de una cotización (del sitio o capturada). */
export async function updateManualQuote(id: string, _prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const t = getAdminDictionary(await getAdminLang());
  const ctx = await guardAction(QUOTE_ROLES);
  if (!ctx) return { ok: false, error: t.common.noPermission };
  if (!z.uuid().safeParse(id).success) return { ok: false, error: t.common.error };
  const quote = await getQuoteAdmin(id);
  if (!quote) return { ok: false, error: t.common.error };

  const read = await readManualForm(form, t, new Set(quote.quote_items.map((i) => i.id)));
  if (read.error) return read.error;
  const d = read.data;
  try {
    await updateQuoteFullRow(
      id,
      { name: d.name, company: d.company, clientType: d.clientType, email: d.email, phone: d.phone, notes: d.notes || null, locale: d.locale },
      d.rows,
      ctx.user.id,
    );
  } catch (err) {
    console.error("[cotizacion] no se pudo editar", err instanceof Error ? err.message : err);
    return { ok: false, error: t.common.error };
  }
  redirect(`/admin/cotizaciones/${id}?editada=1`);
}

/** Borra una cotización con sus artículos. Solo administradores. */
export async function deleteQuote(id: string): Promise<ActionResult> {
  const t = getAdminDictionary(await getAdminLang());
  const ctx = await guardAction(ADMIN_ROLES);
  if (!ctx) return { ok: false, error: t.common.noPermission };
  if (!z.uuid().safeParse(id).success) return { ok: false, error: t.common.error };
  let folio: string | null;
  try {
    folio = await deleteQuoteRow(id, ctx.user.id);
  } catch {
    return { ok: false, error: t.common.error };
  }
  if (!folio) return { ok: false, error: t.common.error };
  redirect(`/admin/cotizaciones?eliminada=${encodeURIComponent(folio)}`);
}
