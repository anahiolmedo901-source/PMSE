import { after, NextResponse } from "next/server";
import type { Product } from "@/data/catalog";
import { listProducts } from "@/lib/catalog";
import { saveQuoteMysql } from "@/lib/db/cotizaciones-mysql";
import { isMysqlConfigured } from "@/lib/db/mysql";
import { getCompanyMailbox, getNotifyEmails, isEmailConfigured, sendEmail } from "@/lib/email/enviar";
import { quoteToClient, quoteToStaff, type QuoteEmailData } from "@/lib/email/plantillas";
import { readJsonBody } from "@/lib/leer-json";
import { clientKey, isRateLimited } from "@/lib/rate-limit";
import { site } from "@/lib/site";
import { createServiceClient } from "@/lib/supabase/server";
import { verifyTurnstile } from "@/lib/turnstile";
import { quoteRequestSchema, type QuoteRequest } from "@/lib/validation";

export async function POST(request: Request) {
  if (isRateLimited(`quote:${clientKey(request)}`)) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  const read = await readJsonBody(request);
  if (!read.ok) return NextResponse.json({ error: read.status === 413 ? "too_large" : "invalid_json" }, { status: read.status });
  const body = read.body;

  const parsed = quoteRequestSchema.safeParse(body);
  if (!parsed.success) {
    const fields = [...new Set(parsed.error.issues.map((i) => String(i.path[0])))];
    return NextResponse.json({ error: "invalid", fields }, { status: 422 });
  }
  const data = parsed.data;

  if (!(await verifyTurnstile(data.turnstileToken, clientKey(request)))) {
    return NextResponse.json({ error: "captcha" }, { status: 403 });
  }

  // Solo equipos que existen en el catálogo publicado.
  const catalog = await listProducts();
  const items = data.items.map((item) => ({ ...item, product: catalog.find((p) => p.slug === item.slug) }));
  if (items.some((i) => !i.product)) {
    return NextResponse.json({ error: "invalid", fields: ["items"] }, { status: 422 });
  }

  const quote = isMysqlConfigured
    ? await saveQuoteMysql({
        name: data.name,
        company: data.company,
        clientType: data.clientType,
        email: data.email,
        phone: data.phone,
        notes: data.notes || null,
        locale: data.locale,
        items: items.map((i) => ({ slug: i.slug, name: i.product!.es.name, sku: i.product!.sku, qty: i.qty })),
      }).catch((err: unknown) => {
        console.error("[cotizacion] no se pudo guardar en MySQL", err instanceof Error ? err.message : err);
        return NextResponse.json({ error: "server" }, { status: 500 });
      })
    : await saveInSupabase(data, items);
  if (quote instanceof NextResponse) return quote;

  // Los correos salen después de responder: el cliente no espera y un fallo
  // de correo no pierde la cotización (ya está guardada en el panel).
  if (isEmailConfigured()) {
    const email: QuoteEmailData = {
      folio: quote.folio,
      name: data.name,
      company: data.company,
      clientType: data.clientType,
      email: data.email,
      phone: data.phone,
      notes: data.notes,
      locale: data.locale,
      items: items.map((i) => ({ name: { es: i.product!.es.name, en: i.product!.en.name }, sku: i.product!.sku, qty: i.qty })),
      adminUrl: `${site.url}/admin/cotizaciones/${quote.id}`,
    };
    after(() => sendQuoteEmails(email));
  }

  return NextResponse.json({ folio: quote.folio }, { status: 201 });
}

async function sendQuoteEmails(q: QuoteEmailData) {
  const staff = await getNotifyEmails();
  if (staff.length === 0) console.warn("[cotizacion] no hay correos de aviso en Panel → Ajustes");
  await Promise.all([
    sendEmail({ ...quoteToStaff(q), to: staff, replyTo: q.email, idempotencyKey: `cotizacion-${q.folio}-equipo` }, `aviso ${q.folio}`),
    sendEmail(
      // Si el cliente contesta la confirmación, la respuesta llega al buzón de ventas.
      { ...quoteToClient(q), to: [q.email], replyTo: getCompanyMailbox() ?? staff[0], idempotencyKey: `cotizacion-${q.folio}-cliente` },
      `confirmación ${q.folio}`,
    ),
  ]);
}

/** Versión Supabase (Vercel): guarda la cotización y sus equipos con la service role key. */
async function saveInSupabase(
  data: QuoteRequest,
  items: { slug: string; qty: number; product?: Product }[],
): Promise<{ id: string; folio: string } | NextResponse> {
  const db = createServiceClient();
  if (!db) {
    // Sin base de datos no se puede guardar. En desarrollo se simula el folio
    // para poder probar la pantalla; en producción se avisa del error.
    if (process.env.NODE_ENV === "production") {
      console.error("[cotizacion] Supabase no está configurado");
      return NextResponse.json({ error: "not_configured" }, { status: 503 });
    }
    return NextResponse.json({ folio: "PMSE-DEMO-0000" }, { status: 201 });
  }

  const { data: quote, error } = await db
    .from("quote_requests")
    .insert({
      name: data.name,
      company: data.company,
      client_type: data.clientType,
      email: data.email,
      phone: data.phone,
      notes: data.notes || null,
      locale: data.locale,
    })
    .select("id, folio")
    .single();
  if (error || !quote) {
    console.error("[cotizacion] no se pudo guardar", error?.message);
    return NextResponse.json({ error: "server" }, { status: 500 });
  }

  if (items.length > 0) {
    const { data: rows, error: lookupError } = await db
      .from("products")
      .select("id, slug")
      .in("slug", items.map((i) => i.slug));
    const ids = new Map((rows ?? []).map((r) => [r.slug as string, r.id as string]));
    const { error: itemsError } = lookupError
      ? { error: lookupError }
      : await db.from("quote_items").insert(
          items.map((i) => ({
            quote_id: quote.id,
            product_id: ids.get(i.slug) ?? null,
            product_name: i.product!.es.name,
            sku: i.product!.sku,
            qty: i.qty,
          })),
        );
    if (itemsError) {
      // Sin partidas la cotización queda incompleta: se borra y se reporta el error.
      await db.from("quote_requests").delete().eq("id", quote.id);
      console.error("[cotizacion] no se pudieron guardar los equipos", itemsError.message);
      return NextResponse.json({ error: "server" }, { status: 500 });
    }
  }

  return quote;
}
