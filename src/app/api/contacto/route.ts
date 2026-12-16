import { NextResponse } from "next/server";
import { clientKey, isRateLimited } from "@/lib/rate-limit";
import { contactMessageSchema } from "@/lib/validation";

export async function POST(request: Request) {
  if (isRateLimited(`contact:${clientKey(request)}`)) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = contactMessageSchema.safeParse(body);
  if (!parsed.success) {
    const fields = [...new Set(parsed.error.issues.map((i) => String(i.path[0])))];
    return NextResponse.json({ error: "invalid", fields }, { status: 422 });
  }

  // Pendiente (fase de cotizaciones): enviar el mensaje por correo con Resend.
  console.info("[contacto] mensaje recibido");
  return NextResponse.json({ ok: true }, { status: 201 });
}
