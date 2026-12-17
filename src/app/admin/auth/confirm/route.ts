import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createSessionClient } from "@/lib/supabase/session";

const OTP_TYPES: EmailOtpType[] = ["recovery", "invite", "magiclink", "email", "signup", "email_change"];

/**
 * Destino de los enlaces de correo de Supabase (contraseña nueva, invitación).
 * Abre la sesión y manda a "next" (solo rutas del panel).
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const next = params.get("next");
  const target = next && next.startsWith("/admin/") && !next.startsWith("//") ? next : "/admin/cuenta";

  const supabase = await createSessionClient();
  const tokenHash = params.get("token_hash");
  const type = params.get("type") as EmailOtpType | null;
  const code = params.get("code");

  let ok = false;
  if (tokenHash && type && OTP_TYPES.includes(type)) {
    ok = !(await supabase.auth.verifyOtp({ type, token_hash: tokenHash })).error;
  } else if (code) {
    ok = !(await supabase.auth.exchangeCodeForSession(code)).error;
  }

  const url = request.nextUrl.clone();
  url.search = "";
  url.pathname = ok ? target : "/admin/login";
  if (!ok) url.searchParams.set("error", "enlace");
  return NextResponse.redirect(url);
}
