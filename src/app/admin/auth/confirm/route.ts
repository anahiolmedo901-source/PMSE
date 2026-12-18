import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/admin/auth";
import { consumePasswordToken, createSession } from "@/lib/admin/datos";

/**
 * Destino de los enlaces de un solo uso (invitación o «olvidé mi contraseña»).
 * Si el enlace es válido abre la sesión y manda a Mi cuenta para poner la contraseña.
 */
export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token") ?? "";
  const userId = token.length >= 20 && token.length <= 100 ? await consumePasswordToken(token) : null;

  const url = request.nextUrl.clone();
  url.search = "";
  if (!userId) {
    url.pathname = "/admin/login";
    url.searchParams.set("error", "enlace");
    return NextResponse.redirect(url);
  }

  const session = await createSession(userId);
  url.pathname = "/admin/cuenta";
  const res = NextResponse.redirect(url);
  res.cookies.set(SESSION_COOKIE, session.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/admin",
    expires: session.expires,
  });
  return res;
}
