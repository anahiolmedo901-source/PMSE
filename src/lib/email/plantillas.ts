import "server-only";
import type { Locale } from "@/i18n/config";
import { mobileLine, site } from "@/lib/site";

/*
 * Correos de PMSE en HTML sencillo (tablas y estilos en línea, como piden los
 * clientes de correo) y en texto plano. Todo lo que escribe el cliente se escapa.
 */

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
/** Para el asunto: sin saltos de línea y corto. */
const oneLine = (s: string, max = 80) => s.replace(/\s+/g, " ").trim().slice(0, max);

/** Logo del encabezado: imagen publicada en el sitio (los correos no pueden usar archivos locales). */
function logoUrl() {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || site.url).replace(/\/$/, "");
  return `${base}/brand/pmse-logo-correo.png`;
}

/**
 * Texto de vista previa (lo que la bandeja muestra después del asunto). Sin esto, Gmail y
 * Outlook muestran el nombre de la empresa del encabezado; así se ve directo el cuerpo.
 */
function preheader(body: string) {
  const text = body
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 150);
  // Relleno invisible para que el cliente no complete la vista previa con el encabezado.
  const filler = "&#847;&zwnj;&nbsp;".repeat(90);
  return `<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:#f6f5f7;opacity:0">${text}${filler}</div>`;
}

function layout(lang: Locale, title: string, body: string) {
  return `<!doctype html>
<html lang="${lang}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:#f6f5f7;font-family:Arial,Helvetica,sans-serif;color:#202020">
${preheader(body)}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f5f7;padding:24px 12px">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border:1px solid #d4cdd2;border-radius:4px">
<tr><td style="background:#202020;padding:14px 24px;border-bottom:4px solid #b5b94b">
<table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td style="vertical-align:middle;padding-right:12px"><img src="${esc(logoUrl())}" width="104" height="45" alt="PMSE" style="display:block;border:0;width:104px;height:45px"></td>
<td style="vertical-align:middle;font-size:16px;line-height:22px;font-weight:bold;letter-spacing:0.3px;color:#ffffff">Plumber Municipal Sewer Equipment, Inc.</td>
</tr></table>
</td></tr>
<tr><td style="padding:24px">${body}</td></tr>
<tr><td style="padding:16px 24px;border-top:1px solid #d4cdd2;font-size:12px;color:#58585a">
<strong style="color:#202020">${esc(site.company)}</strong><br>
${esc(site.address.street)}, ${esc(site.address.city)}, ${esc(site.address.region)} ${esc(site.address.postalCode)}<br>
${lang === "es" ? "Oficina" : "Office"}: <a href="tel:+1${site.phoneOffice.replace(/\D/g, "")}" style="color:#58585a;text-decoration:none">${esc(site.phoneOffice)}</a>
&nbsp;·&nbsp; ${lang === "es" ? "Celular" : "Mobile"}: <a href="tel:+1${site.phoneMobile.replace(/\D/g, "")}" style="color:#58585a;text-decoration:none">${esc(site.phoneMobile)}</a><br>
${lang === "es" ? "Atención directa" : "Direct contact"}: ${esc(site.contactName)} · <a href="mailto:${esc(site.email)}" style="color:#8a5a7e">${esc(site.email)}</a>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

const h1 = (s: string) => `<h1 style="margin:0 0 8px;font-size:22px;text-transform:uppercase;letter-spacing:1px">${esc(s)}</h1>`;
const p = (s: string) => `<p style="margin:0 0 12px;font-size:14px;line-height:22px">${s}</p>`;
const folioTag = (folio: string) =>
  `<p style="margin:0 0 16px"><span style="display:inline-block;background:#fdecf5;color:#320c2c;font-family:monospace;font-size:14px;padding:4px 8px;border-radius:4px">${esc(folio)}</span></p>`;
const button = (href: string, label: string) =>
  `<p style="margin:20px 0 0"><a href="${esc(href)}" style="display:inline-block;background:#b5b94b;color:#202020;text-decoration:none;font-weight:bold;font-size:13px;text-transform:uppercase;letter-spacing:1px;padding:12px 20px;border-radius:4px">${esc(label)}</a></p>`;

function rows(pairs: [string, string][]) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;margin:0 0 16px">${pairs
    .map(
      ([k, v]) =>
        `<tr><td style="padding:4px 12px 4px 0;color:#58585a;font-size:12px;text-transform:uppercase;white-space:nowrap;vertical-align:top">${esc(k)}</td><td style="padding:4px 0">${v}</td></tr>`,
    )
    .join("")}</table>`;
}

function itemsTable(items: QuoteEmailItem[], lang: Locale, empty: string) {
  if (items.length === 0) return p(esc(empty));
  const head = lang === "es" ? ["Equipo", "SKU", "Cant."] : ["Equipment", "SKU", "Qty"];
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;border-collapse:collapse;margin:0 0 16px">
<tr>${head.map((h, i) => `<th align="${i === 2 ? "right" : "left"}" style="padding:6px 4px;border-bottom:2px solid #202020;font-size:12px;text-transform:uppercase">${h}</th>`).join("")}</tr>
${items
  .map(
    (i) =>
      `<tr><td style="padding:6px 4px;border-bottom:1px solid #d4cdd2">${esc(i.name[lang])}</td><td style="padding:6px 4px;border-bottom:1px solid #d4cdd2;font-family:monospace;white-space:nowrap">${esc(i.sku)}</td><td align="right" style="padding:6px 4px;border-bottom:1px solid #d4cdd2;font-family:monospace">${i.qty}</td></tr>`,
  )
  .join("")}
</table>`;
}

const itemsText = (items: QuoteEmailItem[], lang: Locale, empty: string) =>
  items.length === 0 ? empty : items.map((i) => `- ${i.qty} × ${i.name[lang]} (${i.sku})`).join("\n");

export interface QuoteEmailItem {
  name: Record<Locale, string>;
  sku: string;
  qty: number;
}

export interface QuoteEmailData {
  folio: string;
  name: string;
  company: string;
  clientType: string;
  email: string;
  phone: string;
  notes: string;
  locale: Locale;
  items: QuoteEmailItem[];
  /** Enlace a la cotización en el panel. */
  adminUrl: string;
}

const clientTypeEs: Record<string, string> = {
  municipality: "Municipio",
  contractor: "Contratista",
  plumber: "Plomero",
  homeowner: "Particular",
};

/** Aviso interno: llegó una cotización. Siempre en español. */
export function quoteToStaff(q: QuoteEmailData) {
  const subject = `Nueva cotización ${q.folio} · ${oneLine(q.company)}`;
  const html = layout(
    "es",
    subject,
    h1("Nueva solicitud de cotización") +
      folioTag(q.folio) +
      rows([
        ["Empresa", esc(q.company)],
        ["Contacto", esc(q.name)],
        ["Tipo", esc(clientTypeEs[q.clientType] ?? q.clientType)],
        ["Teléfono", `<a href="tel:${esc(q.phone.replace(/[^0-9+]/g, ""))}" style="color:#8a5a7e">${esc(q.phone)}</a>`],
        ["Correo", `<a href="mailto:${esc(q.email)}" style="color:#8a5a7e">${esc(q.email)}</a>`],
        ["Idioma", q.locale.toUpperCase()],
      ]) +
      itemsTable(q.items, "es", "Sin equipos seleccionados: pide asesoría.") +
      (q.notes ? `<p style="margin:0 0 4px;font-size:12px;color:#58585a;text-transform:uppercase">Mensaje</p>${p(esc(q.notes).replace(/\n/g, "<br>"))}` : "") +
      button(q.adminUrl, "Abrir en el panel"),
  );
  const text = [
    `Nueva solicitud de cotización ${q.folio}`,
    "",
    `Empresa: ${q.company}`,
    `Contacto: ${q.name}`,
    `Tipo: ${clientTypeEs[q.clientType] ?? q.clientType}`,
    `Teléfono: ${q.phone}`,
    `Correo: ${q.email}`,
    `Idioma: ${q.locale.toUpperCase()}`,
    "",
    "Equipos:",
    itemsText(q.items, "es", "Sin equipos seleccionados: pide asesoría."),
    ...(q.notes ? ["", "Mensaje:", q.notes] : []),
    "",
    `Abrir en el panel: ${q.adminUrl}`,
  ].join("\n");
  return { subject, html, text };
}

/** Confirmación para el cliente, en su idioma. */
export function quoteToClient(q: QuoteEmailData) {
  const es = q.locale === "es";
  const subject = es ? `Recibimos tu solicitud · Folio ${q.folio}` : `We received your request · Folio ${q.folio}`;
  const intro = es
    ? `Hola ${q.name}, gracias por contactar a PMSE. Recibimos tu solicitud de cotización y un especialista en Gardena te responderá en menos de 24 horas hábiles.`
    : `Hi ${q.name}, thank you for contacting PMSE. We received your quote request and a specialist in Gardena will reply within 24 business hours.`;
  const closing = es
    ? `Si necesitas algo antes, llámanos al ${site.phoneOffice} o responde a este correo.`
    : `If you need anything sooner, call us at ${site.phoneOffice} or reply to this email.`;
  const empty = es ? "Sin equipos seleccionados: te asesoramos." : "No equipment selected: we will advise you.";
  const html = layout(
    q.locale,
    subject,
    h1(es ? "Solicitud recibida" : "Request received") +
      folioTag(q.folio) +
      p(esc(intro)) +
      itemsTable(q.items, q.locale, empty) +
      p(esc(closing)),
  );
  const text = [
    es ? "Solicitud recibida" : "Request received",
    `Folio: ${q.folio}`,
    "",
    intro,
    "",
    itemsText(q.items, q.locale, empty),
    "",
    closing,
    "",
    `${site.company} · ${site.address.city}, ${site.address.region}`,
  ].join("\n");
  return { subject, html, text };
}

export interface ContactEmailData {
  name: string;
  email: string;
  message: string;
  locale: Locale;
}

/** Aviso interno: mensaje del formulario de contacto. */
export function contactToStaff(c: ContactEmailData) {
  const subject = `Mensaje de contacto · ${oneLine(c.name, 60)}`;
  const html = layout(
    "es",
    subject,
    h1("Mensaje desde el sitio") +
      rows([
        ["Nombre", esc(c.name)],
        ["Correo", `<a href="mailto:${esc(c.email)}" style="color:#8a5a7e">${esc(c.email)}</a>`],
        ["Idioma", c.locale.toUpperCase()],
      ]) +
      p(esc(c.message).replace(/\n/g, "<br>")) +
      p('<span style="color:#58585a;font-size:12px">Responde a este correo para contestarle directamente.</span>'),
  );
  const text = [`Mensaje desde el sitio`, "", `Nombre: ${c.name}`, `Correo: ${c.email}`, `Idioma: ${c.locale.toUpperCase()}`, "", c.message].join("\n");
  return { subject, html, text };
}

/**
 * Mensaje libre escrito en Panel → Correo. El texto lo escribe el equipo; igual se escapa.
 * Firma: «Equipo de PMSE» y el buzón de ventas, sin el nombre ni el correo de quien lo envía
 * (empresa, teléfono y contacto van en el pie).
 */
export function customMessageEmail(d: { lang: Locale; subject: string; message: string; team: string; mailbox: string | null }) {
  const subject = oneLine(d.subject, 200);
  // Firma corta: empresa, teléfono y contacto ya van en el pie del correo.
  const signature = [d.team, d.mailbox, mobileLine(d.lang)].filter((v): v is string => !!v);
  const html = layout(
    d.lang,
    subject,
    d.message
      .trim()
      .split(/\n{2,}/)
      .map((block) => p(esc(block).replace(/\n/g, "<br>")))
      .join("") +
      `<p style="margin:20px 0 0;font-size:14px;line-height:20px;color:#58585a">${signature.map(esc).join("<br>")}</p>`,
  );
  const text = [d.message.trim(), "", "--", ...signature].join("\n");
  return { subject, html, text };
}

/** Correo de prueba de Panel → Ajustes: muestra desde qué buzón sale y quién lo pidió. */
export function testEmail(d: { subject: string; body: string; from: string; requestedBy: string }) {
  const html = layout(
    "es",
    d.subject,
    h1("Prueba de correo") +
      rows([
        ["Remitente", esc(d.from)],
        ["Pedido por", esc(d.requestedBy)],
      ]) +
      p(esc(d.body)),
  );
  const text = ["Prueba de correo", "", `Remitente: ${d.from}`, `Pedido por: ${d.requestedBy}`, "", d.body].join("\n");
  return { subject: d.subject, html, text };
}

export interface InviteEmailData {
  link: string;
  roleLabel: string;
  invitedBy: string;
}

/** Invitación al panel (en español: el equipo de PMSE). El enlace vence en 3 días. */
export function inviteToPanel(d: InviteEmailData) {
  const subject = "Acceso al panel de PMSE";
  const html = layout(
    "es",
    subject,
    h1("Te dieron acceso al panel") +
      p(`${esc(d.invitedBy)} te dio acceso al panel de administración de PMSE como <strong>${esc(d.roleLabel)}</strong>.`) +
      p("Abre el botón para crear tu contraseña. El enlace es de un solo uso y vence en 3 días; si vence, pide uno nuevo.") +
      button(d.link, "Crear mi contraseña"),
  );
  const text = `${d.invitedBy} te dio acceso al panel de PMSE como ${d.roleLabel}.
Crea tu contraseña con este enlace (un solo uso, vence en 3 días):
${d.link}`;
  return { subject, html, text };
}

/** «Olvidé mi contraseña» del panel. El enlace vence en 1 hora. */
export function passwordReset(d: { link: string }) {
  const subject = "Cambiar tu contraseña del panel de PMSE";
  const html = layout(
    "es",
    subject,
    h1("Cambiar tu contraseña") +
      p("Alguien pidió cambiar la contraseña de tu cuenta del panel de PMSE. Si fuiste tú, abre el botón.") +
      p("El enlace es de un solo uso y vence en 1 hora. Si no lo pediste, ignora este correo: tu contraseña sigue igual.") +
      button(d.link, "Poner contraseña nueva"),
  );
  const text = `Para cambiar tu contraseña del panel de PMSE abre este enlace (un solo uso, vence en 1 hora):
${d.link}
Si no lo pediste, ignora este correo.`;
  return { subject, html, text };
}

/** Respuesta de ventas al cliente con la cotización (el PDF va adjunto). */
export function quoteReplyEmail(lang: Locale, folio: string, reply: { subject: string; text: string }) {
  const html = layout(
    lang,
    reply.subject,
    h1(lang === "es" ? "Cotización" : "Quote") +
      folioTag(folio) +
      reply.text
        .split(/\n{2,}/)
        .map((block) => p(esc(block).replace(/\n/g, "<br>")))
        .join(""),
  );
  return { subject: reply.subject, html, text: reply.text };
}
