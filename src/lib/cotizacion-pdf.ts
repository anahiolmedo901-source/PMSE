import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFImage, type PDFPage } from "pdf-lib";
import sharp from "sharp";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { PRICING_TEXT, currenciesOf, formatMoney, localizeShippingMethod, totalsFor, type Currency, type CurrencyTotals, type Pricing } from "@/lib/cotizacion-precios";
import { addressLine, site } from "@/lib/site";

/*
 * PDF de la cotización con el formato de PMSE (hoja carta).
 * Lo genera el panel: el gerente de ventas decide si lo descarga o lo manda por correo.
 * Fuentes estándar del PDF (Helvetica): no hace falta incrustar archivos de letra.
 */

export interface QuoteForPdf {
  folio: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  created_at: string;
  items: { id: string; product_name: string; sku: string | null; qty: number }[];
  pricing: Pricing | null;
}

const W = 612;
const H = 792;
const M = 44;
const INK = rgb(0.11, 0.12, 0.13);
const MUTED = rgb(0.38, 0.4, 0.42);
const LINE = rgb(0.82, 0.83, 0.84);
// Colores de la marca: carbón #202020, verde olivo #b5b94b y morado #8a5a7e.
const BRAND = rgb(0x20 / 255, 0x20 / 255, 0x20 / 255);
const ACCENT = rgb(0xb5 / 255, 0xb9 / 255, 0x4b / 255);
const PRIMARY = rgb(0x8a / 255, 0x5a / 255, 0x7e / 255);
const SOFT = rgb(0.95, 0.96, 0.97);

let logoPng: Promise<Buffer | null> | null = null;

/** Logo reducido una sola vez (el original pesa demasiado para cada PDF). */
function loadLogo(): Promise<Buffer | null> {
  logoPng ??= readFile(path.join(/* turbopackIgnore: true */ process.cwd(), "public", "brand", "pmse-logo.png"))
    .then((buf) => sharp(buf).resize({ width: 520 }).png().toBuffer())
    .catch(() => null);
  return logoPng;
}

function dateText(iso: string, lang: Locale) {
  return new Intl.DateTimeFormat(lang === "es" ? "es-MX" : "en-US", { timeZone: "America/Los_Angeles", dateStyle: "long" }).format(new Date(iso));
}

export async function buildQuotePdf(q: QuoteForPdf, lang: Locale): Promise<Uint8Array> {
  const T = PRICING_TEXT[lang];
  const doc = await PDFDocument.create();
  doc.setTitle(`${T.quote} ${q.folio} · PMSE`);
  doc.setAuthor(site.company);
  doc.setCreator(site.company);
  doc.setProducer(site.company);
  doc.setCreationDate(new Date());

  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const logoBuf = await loadLogo();
  const logo: PDFImage | null = logoBuf ? await doc.embedPng(logoBuf) : null;

  // Solo caracteres que la fuente estándar puede dibujar.
  const supported = new Set(regular.getCharacterSet());
  const clean = (s: string) =>
    Array.from(s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/\u2192/g, "->").replace(/[\r\t]/g, " "))
      .map((ch) => (ch === "\n" || supported.has(ch.codePointAt(0)!) ? ch : "?"))
      .join("");

  const pricing = q.pricing;
  const currencies: Currency[] = pricing ? currenciesOf(pricing.currency) : [];
  const totals: CurrencyTotals[] = pricing ? currencies.map((c) => totalsFor(pricing, q.items, c)) : [];
  const money = (n: number | null, cur: Currency, withCode = false) =>
    n === null ? T.pending : withCode ? formatMoney(n, cur, lang) : formatMoney(n, cur, lang).replace(/ (USD|MXN)$/, "");

  let page: PDFPage = doc.addPage([W, H]);
  const pages: PDFPage[] = [page];
  let y = H - M;

  const text = (s: string, x: number, yy: number, size = 9, font: PDFFont = regular, color = INK) =>
    page.drawText(clean(s), { x, y: yy, size, font, color });
  const width = (s: string, size: number, font: PDFFont = regular) => font.widthOfTextAtSize(clean(s), size);
  const right = (s: string, xRight: number, yy: number, size = 9, font: PDFFont = regular, color = INK) =>
    text(s, xRight - width(s, size, font), yy, size, font, color);

  /** Parte un texto en renglones que caben en maxWidth. */
  const wrap = (s: string, size: number, maxWidth: number, font: PDFFont = regular): string[] => {
    const out: string[] = [];
    for (const para of clean(s).split("\n")) {
      let line = "";
      for (const word of para.split(/\s+/).filter(Boolean)) {
        const next = line ? `${line} ${word}` : word;
        if (font.widthOfTextAtSize(next, size) <= maxWidth) line = next;
        else {
          if (line) out.push(line);
          // Palabra más larga que el renglón: se corta.
          let w = word;
          while (font.widthOfTextAtSize(w, size) > maxWidth && w.length > 1) {
            let cut = w.length - 1;
            while (cut > 1 && font.widthOfTextAtSize(w.slice(0, cut), size) > maxWidth) cut--;
            out.push(w.slice(0, cut));
            w = w.slice(cut);
          }
          line = w;
        }
      }
      out.push(line);
    }
    return out;
  };

  const newPage = () => {
    page = doc.addPage([W, H]);
    pages.push(page);
    y = H - M;
    text(`${site.shortName} · ${T.quote} ${q.folio}`, M, y - 4, 9, bold, MUTED);
    y -= 22;
  };
  // El aviso de marcas va al pie de cada hoja; el contenido se detiene antes de llegar a él.
  const marks = wrap(getDictionary(lang).footer.trademarks, 6.5, W - 2 * M);
  const contentBottom = Math.max(M + 40, M + 2 + marks.length * 8 + 16);

  /** Deja espacio para `need` puntos; si no cabe, sigue en otra hoja. */
  const ensure = (need: number) => {
    if (y - need < contentBottom) newPage();
  };

  // --- Encabezado --------------------------------------------------------------
  if (logo) {
    const lw = 170;
    const lh = (logo.height / logo.width) * lw;
    page.drawImage(logo, { x: M, y: y - lh, width: lw, height: lh });
  } else {
    text(site.shortName, M, y - 26, 28, bold, PRIMARY);
  }
  const contact = [
    site.company,
    addressLine,
    `Tel. ${site.phoneOffice} · Cel. ${site.phoneMobile}`,
    site.email,
    site.url.replace(/^https?:\/\//, ""),
  ];
  contact.forEach((line, i) => right(line, W - M, y - 10 - i * 12, i === 0 ? 9.5 : 8.5, i === 0 ? bold : regular, i === 0 ? INK : MUTED));
  y -= 82;

  // Franja del título
  page.drawRectangle({ x: M, y: y - 34, width: W - 2 * M, height: 34, color: BRAND });
  page.drawRectangle({ x: M, y: y - 34, width: 6, height: 34, color: ACCENT });
  text(T.quote.toUpperCase(), M + 16, y - 23, 16, bold, ACCENT);
  right(`${T.folio}: ${q.folio}`, W - M - 12, y - 15, 9.5, bold, rgb(1, 1, 1));
  right(`${T.date}: ${dateText(q.created_at, lang)}`, W - M - 12, y - 27, 8.5, regular, rgb(0.85, 0.85, 0.85));
  y -= 50;

  // --- Cliente -----------------------------------------------------------------
  text(T.client.toUpperCase(), M, y, 8, bold, MUTED);
  y -= 14;
  const clientRows: [string, string][] = [
    [T.company, q.company],
    [T.contact, q.name],
    [T.email, q.email],
    [T.phone, q.phone],
  ];
  const colW = (W - 2 * M) / 2;
  clientRows.forEach(([label, value], i) => {
    const x = M + (i % 2) * colW;
    const yy = y - Math.floor(i / 2) * 26;
    text(label, x, yy, 7.5, regular, MUTED);
    text(wrap(value, 10, colW - 10, bold)[0] ?? "", x, yy - 11, 10, bold);
  });
  y -= 60;

  // --- Artículos ---------------------------------------------------------------
  const tableW = W - 2 * M;
  const qtyW = 36;
  const moneyW = currencies.length === 2 ? 66 : currencies.length === 1 ? 92 : 0;
  const descW = tableW - qtyW - moneyW * 2 * currencies.length;
  const cols = { desc: M + 8, qtyRight: M + descW + qtyW - 6 };
  const moneyRight = (ci: number, k: 0 | 1) => M + descW + qtyW + moneyW * (ci * 2 + k + 1) - 6;

  // Encabezado en dos renglones: concepto arriba y moneda abajo, para que no se encimen.
  const header = () => {
    page.drawRectangle({ x: M, y: y - 26, width: tableW, height: 26, color: SOFT });
    text(T.item.toUpperCase(), cols.desc, y - 16, 7.5, bold, MUTED);
    right(T.qty.toUpperCase(), cols.qtyRight, y - 16, 7.5, bold, MUTED);
    currencies.forEach((c, ci) => {
      right(T.unit.toUpperCase(), moneyRight(ci, 0), y - 11, 7, bold, MUTED);
      right(c, moneyRight(ci, 0), y - 21, 7, regular, MUTED);
      right(T.amount.toUpperCase(), moneyRight(ci, 1), y - 11, 7, bold, MUTED);
      right(c, moneyRight(ci, 1), y - 21, 7, regular, MUTED);
    });
    y -= 26;
  };
  header();

  q.items.forEach((item, idx) => {
    const nameLines = wrap(item.product_name, 9.5, descW - 16, bold);
    const rowH = 10 + nameLines.length * 12 + (item.sku ? 11 : 0);
    if (y - rowH < M + 40) {
      newPage();
      header();
    }
    let yy = y - 14;
    nameLines.forEach((l) => {
      text(l, cols.desc, yy, 9.5, bold);
      yy -= 12;
    });
    if (item.sku) text(`SKU ${item.sku}`, cols.desc, yy + 1, 7.5, regular, MUTED);
    right(String(item.qty), cols.qtyRight, y - 14, 9.5);
    totals.forEach((t, ci) => {
      const line = t.lines[item.id];
      right(money(line?.unit ?? null, t.currency), moneyRight(ci, 0), y - 14, 8.5, regular, line?.unit === null ? MUTED : INK);
      right(money(line?.total ?? null, t.currency), moneyRight(ci, 1), y - 14, 8.5, bold, line?.total === null ? MUTED : INK);
    });
    y -= rowH;
    if (idx < q.items.length - 1) page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 0.5, color: LINE });
  });
  page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 1, color: INK });
  y -= 8;

  // --- Totales -----------------------------------------------------------------
  if (pricing && totals.length) {
    const rows: { label: string; values: (string | null)[]; strong?: boolean }[] = [];
    rows.push({ label: T.subtotal, values: totals.map((t) => money(t.subtotal, t.currency, true)) });
    if (pricing.discount.on) {
      const label = pricing.discount.label ? `${T.discount} (${pricing.discount.label})` : T.discount;
      rows.push({ label, values: totals.map((t) => (t.discount === null ? T.pending : `-${money(t.discount, t.currency, true)}`)) });
    }
    if (pricing.tax.on) {
      const detail = [pricing.tax.label, pricing.tax.percent !== null ? `${pricing.tax.percent}%` : ""].filter(Boolean).join(" ");
      rows.push({ label: detail ? `${T.tax} (${detail})` : T.tax, values: totals.map((t) => money(t.tax, t.currency, true)) });
    }
    if (pricing.shipping.on) {
      const method = localizeShippingMethod(pricing.shipping.method, lang);
      const label = method ? `${T.shipping} (${method})` : T.shipping;
      rows.push({ label, values: totals.map((t) => money(t.shipping, t.currency, true)) });
    }
    rows.push({ label: T.total, values: totals.map((t) => money(t.total, t.currency, true)), strong: true });

    const valueW = 112;
    const labelRight = W - M - valueW * totals.length - 10;
    const labelMax = Math.max(120, labelRight - M - 120);
    ensure(rows.length * 16 + 30);
    for (const r of rows) {
      const lines = wrap(r.label, r.strong ? 10 : 8.5, labelMax, r.strong ? bold : regular);
      const rowH = r.strong ? 22 : 8 + lines.length * 11;
      ensure(rowH);
      if (r.strong) page.drawRectangle({ x: labelRight - 150, y: y - rowH + 4, width: W - M - (labelRight - 150), height: rowH, color: SOFT });
      lines.forEach((l, i) => right(l, labelRight, y - 11 - i * 11, r.strong ? 10 : 8.5, r.strong ? bold : regular, r.strong ? INK : MUTED));
      r.values.forEach((v, ci) => right(v ?? T.pending, W - M - 6 - valueW * (totals.length - 1 - ci), y - 11, r.strong ? 10 : 9, r.strong ? bold : regular, v === T.pending ? MUTED : INK));
      y -= rowH;
    }
    if (pricing.currency === "BOTH" && pricing.rate) {
      right(`${T.rate}: 1 USD = ${pricing.rate} MXN`, W - M - 6, y - 10, 7.5, regular, MUTED);
      y -= 14;
    }
    const missing = totals[0]?.missingPrices ?? 0;
    if (missing > 0) {
      right(T.missing.replace("{n}", String(missing)), W - M - 6, y - 10, 7.5, regular, MUTED);
      y -= 14;
    }
  }
  y -= 10;

  // --- Condiciones y notas -----------------------------------------------------
  const conditions: [string, string][] = [];
  if (pricing?.validity.on && pricing.validity.value) conditions.push([T.validity, pricing.validity.value]);
  if (pricing?.leadTime.on && pricing.leadTime.value) conditions.push([T.leadTime, pricing.leadTime.value]);
  if (pricing?.payment.on && pricing.payment.value) conditions.push([T.payment, pricing.payment.value]);
  if (pricing?.shipping.on && pricing.shipping.note) conditions.push([T.shipping, pricing.shipping.note]);
  if (pricing?.notes.on && pricing.notes.value) conditions.push([T.notes, pricing.notes.value]);

  for (const [label, value] of conditions) {
    const lines = wrap(value, 9, W - 2 * M - 120);
    ensure(10 + lines.length * 12);
    text(label.toUpperCase(), M, y - 9, 7.5, bold, MUTED);
    lines.forEach((l, i) => text(l, M + 120, y - 9 - i * 12, 9));
    y -= 8 + lines.length * 12;
  }

  // Lo que va aparte: impuestos, envío y otros cargos.
  const apart: string[] = [];
  if (!pricing?.tax.on && !pricing?.shipping.on) apart.push(T.extrasApart);
  else {
    if (pricing?.tax.on) apart.push(T.taxApart);
    else apart.push(T.extrasApart);
    if (pricing?.shipping.on && pricing.shipping.usd === null && pricing.shipping.mxn === null) apart.push(T.shippingApart);
  }
  y -= 6;
  for (const a of apart) {
    const lines = wrap(a, 8.5, W - 2 * M - 14);
    ensure(lines.length * 11 + 6);
    page.drawRectangle({ x: M, y: y - lines.length * 11 - 4, width: 3, height: lines.length * 11 + 2, color: ACCENT });
    lines.forEach((l, i) => text(l, M + 10, y - 9 - i * 11, 8.5, regular, INK));
    y -= lines.length * 11 + 8;
  }

  // --- Pie de cada hoja --------------------------------------------------------
  pages.forEach((p, i) => {
    page = p;
    let fy = M - 6 + marks.length * 8;
    p.drawLine({ start: { x: M, y: fy + 8 }, end: { x: W - M, y: fy + 8 }, thickness: 0.5, color: LINE });
    marks.forEach((l) => {
      text(l, M, fy, 6.5, regular, MUTED);
      fy -= 8;
    });
    right(T.page.replace("{n}", String(i + 1)).replace("{total}", String(pages.length)), W - M, M - 18, 7, regular, MUTED);
  });

  return doc.save();
}
