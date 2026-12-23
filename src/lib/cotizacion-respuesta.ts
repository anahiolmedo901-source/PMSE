import type { Locale } from "@/i18n/config";
import { PRICING_TEXT, currenciesOf, formatMoney, hasAnyPrice, localizeShippingMethod, totalsFor, type Pricing } from "@/lib/cotizacion-precios";
import { mobileLine, site } from "@/lib/site";

/*
 * Texto de la respuesta al cliente: lo usan el botón «Responder» (se abre en el programa
 * de correo con todo ya escrito) y el envío con el PDF adjunto. En el idioma del cliente.
 */

export interface QuoteReplyData {
  folio: string;
  name: string;
  items: { id: string; product_name: string; sku: string | null; qty: number }[];
  pricing: Pricing | null;
}

/** Con `mailbox`, la firma del correo enviado por el sitio es «Equipo de PMSE» y ese buzón (sin el nombre de quien envía). */
export function buildQuoteReply(q: QuoteReplyData, lang: Locale, sender: { name: string; mailbox?: string | null }, withAttachment: boolean) {
  const T = PRICING_TEXT[lang];
  const es = lang === "es";
  const p = q.pricing;
  const priced = hasAnyPrice(p);
  const curs = p ? currenciesOf(p.currency) : [];
  const totals = p ? curs.map((c) => totalsFor(p, q.items, c)) : [];
  const fmt = (n: number | null, c: "USD" | "MXN") => (n === null ? T.pending : formatMoney(n, c, lang));
  const joinCur = (pick: (t: (typeof totals)[number]) => number | null) => totals.map((t) => fmt(pick(t), t.currency)).join(" / ");

  const subject = es ? `Cotización PMSE ${q.folio}` : `PMSE Quote ${q.folio}`;
  const lines: string[] = [];
  lines.push(es ? `Hola ${q.name}:` : `Hi ${q.name},`, "");
  lines.push(
    priced
      ? es
        ? `Gracias por tu interés en PMSE. Te compartimos la cotización ${q.folio}:`
        : `Thank you for your interest in PMSE. Here is quote ${q.folio}:`
      : es
        ? `Gracias por tu interés en PMSE. Recibimos tu solicitud ${q.folio} de los siguientes equipos:`
        : `Thank you for your interest in PMSE. We received your request ${q.folio} for the following equipment:`,
    "",
  );

  for (const item of q.items) {
    const sku = item.sku ? ` (${item.sku})` : "";
    if (priced && totals.length) {
      const unit = totals.map((t) => fmt(t.lines[item.id]?.unit ?? null, t.currency)).join(" / ");
      const amount = totals.map((t) => fmt(t.lines[item.id]?.total ?? null, t.currency)).join(" / ");
      lines.push(`- ${item.qty} × ${item.product_name}${sku}: ${unit} ${es ? "c/u" : "each"} = ${amount}`);
    } else lines.push(`- ${item.qty} × ${item.product_name}${sku}`);
  }

  if (p && priced) {
    lines.push("", `${T.subtotal}: ${joinCur((t) => t.subtotal)}`);
    if (p.discount.on) lines.push(`${T.discount}${p.discount.label ? ` (${p.discount.label})` : ""}: -${joinCur((t) => t.discount)}`);
    if (p.tax.on) {
      const detail = [p.tax.label, p.tax.percent !== null ? `${p.tax.percent}%` : ""].filter(Boolean).join(" ");
      lines.push(`${T.tax}${detail ? ` (${detail})` : ""}: ${joinCur((t) => t.tax)}`);
    }
    if (p.shipping.on) {
      const method = localizeShippingMethod(p.shipping.method, lang);
      lines.push(`${T.shipping}${method ? ` (${method})` : ""}: ${joinCur((t) => t.shipping)}`);
    }
    lines.push(`${T.total}: ${joinCur((t) => t.total)}`);
    if (p.currency === "BOTH" && p.rate) lines.push(`${T.rate}: 1 USD = ${p.rate} MXN`);
  }

  const extra: string[] = [];
  if (p?.validity.on && p.validity.value) extra.push(`${T.validity}: ${p.validity.value}`);
  if (p?.leadTime.on && p.leadTime.value) extra.push(`${T.leadTime}: ${p.leadTime.value}`);
  if (p?.payment.on && p.payment.value) extra.push(`${T.payment}: ${p.payment.value}`);
  if (p?.shipping.on && p.shipping.note) extra.push(`${T.shipping}: ${p.shipping.note}`);
  if (p?.notes.on && p.notes.value) extra.push(p.notes.value);
  if (extra.length) lines.push("", ...extra);

  if (priced) lines.push("", p?.tax.on ? T.taxApart : T.extrasApart);
  if (withAttachment) lines.push("", es ? "Te adjunto el PDF con el detalle de la cotización." : "Please find the detailed quote attached as a PDF.");

  lines.push(
    "",
    es ? "Quedo a tus órdenes para cualquier duda." : "Let me know if you have any questions.",
    "",
    es ? "Saludos," : "Best regards,",
    // Enviado por el sitio: firma del equipo (el pie ya trae empresa, teléfono y contacto).
    ...(withAttachment
      ? [es ? "Equipo de PMSE" : "PMSE Team", ...(sender.mailbox ? [sender.mailbox] : []), mobileLine(es ? "es" : "en")]
      : [
          sender.name,
          `${site.company}`,
          `${site.phoneOffice} · ${site.url.replace(/^https?:\/\//, "")}`,
          mobileLine(es ? "es" : "en"),
        ]),
  );

  return { subject, text: lines.join("\n") };
}

/** Enlace mailto: con asunto y cuerpo ya escritos. */
export function mailtoHref(to: string, reply: { subject: string; text: string }, cc?: string | null) {
  // Los programas de correo cortan los enlaces muy largos; el resumen se recorta si hace falta.
  const body = reply.text.length > 1800 ? `${reply.text.slice(0, 1800)}…` : reply.text;
  const clean = (e: string) => e.replace(/[^\w.+@-]/g, "");
  // Con copia al buzón de ventas, para que la conversación quede ahí aunque se conteste desde otra cuenta.
  const copy = cc && cc.toLowerCase() !== to.toLowerCase() ? `&cc=${clean(cc)}` : "";
  return `mailto:${clean(to)}?subject=${encodeURIComponent(reply.subject)}${copy}&body=${encodeURIComponent(body.replace(/\n/g, "\r\n"))}`;
}
