import { NextResponse } from "next/server";
import { productSlugs } from "@/lib/catalog";
import { clientKey, isRateLimited } from "@/lib/rate-limit";
import { quoteRequestSchema } from "@/lib/validation";

function newFolio() {
  const year = new Date().getFullYear();
  const random = crypto.getRandomValues(new Uint32Array(1))[0].toString(36).toUpperCase().padStart(6, "0").slice(0, 6);
  return `PMSE-${year}-${random}`;
}

export async function POST(request: Request) {
  if (isRateLimited(`quote:${clientKey(request)}`)) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = quoteRequestSchema.safeParse(body);
  if (!parsed.success) {
    const fields = [...new Set(parsed.error.issues.map((i) => String(i.path[0])))];
    return NextResponse.json({ error: "invalid", fields }, { status: 422 });
  }

  const unknown = parsed.data.items.filter((i) => !productSlugs.includes(i.slug));
  if (unknown.length > 0) {
    return NextResponse.json({ error: "invalid", fields: ["items"] }, { status: 422 });
  }

  const folio = newFolio();
  // Pendiente (fase de cotizaciones): guardar en quote_requests/quote_items
  // y enviar el correo al cliente y el aviso al equipo con Resend.
  console.info("[cotizacion] nueva solicitud", folio, {
    clientType: parsed.data.clientType,
    items: parsed.data.items.length,
  });

  return NextResponse.json({ folio }, { status: 201 });
}
