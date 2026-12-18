import { NextResponse } from "next/server";
import { getNotifyEmails, isEmailConfigured, sendEmail } from "@/lib/email/enviar";
import { contactToStaff } from "@/lib/email/plantillas";
import { clientKey, isRateLimited } from "@/lib/rate-limit";
import { verifyTurnstile } from "@/lib/turnstile";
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
  const data = parsed.data;

  if (!(await verifyTurnstile(data.turnstileToken, clientKey(request)))) {
    return NextResponse.json({ error: "captcha" }, { status: 403 });
  }

  // El mensaje no se guarda en la base: si el correo no sale, se avisa al visitante
  // para que llame, en lugar de decirle que se envió.
  if (!isEmailConfigured()) {
    if (process.env.NODE_ENV === "production") {
      console.error("[contacto] el envío de correos no está configurado (SMTP_HOST o RESEND_API_KEY)");
      return NextResponse.json({ error: "not_configured" }, { status: 503 });
    }
    console.info("[contacto] mensaje válido (sin correo configurado en desarrollo, no se envió)");
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  const to = await getNotifyEmails();
  if (to.length === 0) {
    console.error("[contacto] no hay correos de aviso en Panel → Ajustes");
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }
  const sent = await sendEmail(
    { ...contactToStaff({ name: data.name, email: data.email, message: data.message, locale: data.locale }), to, replyTo: data.email },
    "contacto",
  );
  if (!sent) return NextResponse.json({ error: "send_failed" }, { status: 502 });
  return NextResponse.json({ ok: true }, { status: 201 });
}
