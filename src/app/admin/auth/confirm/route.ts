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

  if (!userId) return redirect("/admin/login?error=enlace");

  const session = await createSession(userId, true);
  const res = redirect("/admin/cuenta");
  res.cookies.set(SESSION_COOKIE, session.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/admin",
    expires: session.expires,
  });
  return res;
}

/**
 * Redirección relativa: detrás del proxy del hosting (Hostinger) la URL que ve el
 * servidor es la interna (localhost:puerto), no la del dominio. Con una ruta relativa
 * el navegador se queda en el dominio por el que entró.
 */
function redirect(path: string) {
  return new NextResponse(null, { status: 303, headers: { Location: path, "Cache-Control": "no-store" } });
}
