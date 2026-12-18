"use server";

import { refresh } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getCurrentUser, PANEL_ROLES, SESSION_COOKIE, type ActionResult } from "@/lib/admin/auth";
import { hashPassword, PASSWORD_MAX, PASSWORD_MIN, verifyPassword } from "@/lib/admin/credenciales";
import { createPasswordToken, createSession, deleteSession, findUserByEmail, passwordChangeCheck, setPassword } from "@/lib/admin/datos";
import { ADMIN_LANG_COOKIE, getAdminDictionary, getAdminLang } from "@/lib/admin/textos";
import { isMysqlConfigured } from "@/lib/db/mysql";
import { isEmailConfigured, sendEmail } from "@/lib/email/enviar";
import { passwordReset } from "@/lib/email/plantillas";
import { clientIp, isRateLimited, recordFailure, tooManyFailures } from "@/lib/rate-limit";
import { site } from "@/lib/site";

const credentials = z.object({
  email: z.email().max(200),
  password: z.string().min(1).max(PASSWORD_MAX),
});

/** Para comparar contra algo aunque el correo no exista, y tardar lo mismo. */
const DUMMY_HASH =
  "scrypt$16384$8$1$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";

async function ipKey(prefix: string) {
  return `${prefix}:${clientIp(await headers())}`;
}

const LOGIN_WINDOW = 15 * 60 * 1000;

/** Abre la sesión: guarda su huella en la base y el código en una cookie solo para /admin. */
async function startSession(userId: string) {
  const { token, expires } = await createSession(userId);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/admin",
    expires,
  });
}

export async function signIn(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const t = getAdminDictionary(await getAdminLang());
  if (!isMysqlConfigured) return { ok: false, error: t.login.error };
  // Frena a quien intenta adivinar contraseñas: 10 intentos fallidos cada 15 minutos
  // por IP y también por cuenta (aunque cambie de IP, esa cuenta queda en pausa).
  const key = await ipKey("login");
  if (tooManyFailures(key, 10, LOGIN_WINDOW)) return { ok: false, error: t.login.tooMany };

  const parsed = credentials.safeParse({ email: form.get("email"), password: form.get("password") });
  if (!parsed.success) {
    recordFailure(key);
    return { ok: false, error: t.login.error };
  }
  const accountKey = `login-cuenta:${parsed.data.email.toLowerCase()}`;
  if (tooManyFailures(accountKey, 10, LOGIN_WINDOW)) return { ok: false, error: t.login.tooMany };

  const user = await findUserByEmail(parsed.data.email);
  const valid = await verifyPassword(parsed.data.password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !valid) {
    recordFailure(key);
    recordFailure(accountKey);
    return { ok: false, error: t.login.error };
  }
  if (!user.role || !PANEL_ROLES.includes(user.role)) return { ok: false, error: t.login.noAccess };

  await startSession(user.id);
  redirect("/admin");
}

export async function signOut() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await deleteSession(token);
  store.delete({ name: SESSION_COOKIE, path: "/admin" });
  redirect("/admin/login");
}

/** Manda el correo para poner una contraseña nueva. Siempre responde igual, exista o no el correo. */
export async function requestPasswordReset(email: string): Promise<ActionResult> {
  const t = getAdminDictionary(await getAdminLang());
  const parsed = z.email().max(200).safeParse(email.trim().toLowerCase());
  if (!parsed.success) return { ok: false, error: t.login.forgotNeedEmail };
  if (!isEmailConfigured()) return { ok: false, error: t.login.forgotNoEmail };
  if (isRateLimited(await ipKey("reset"), 5, 15 * 60 * 1000)) return { ok: false, error: t.login.tooMany };
  // Máximo 3 correos por cuenta cada hora, para que nadie llene el buzón de otra persona.
  if (isRateLimited(`reset-cuenta:${parsed.data}`, 3, 60 * 60 * 1000)) return { ok: true, message: t.login.forgotSent };

  const user = await findUserByEmail(parsed.data);
  if (user?.role) {
    // La dirección sale de la configuración, no del encabezado Host de la petición.
    const link = new URL("/admin/auth/confirm", site.url);
    link.searchParams.set("token", await createPasswordToken(user.id, "recovery"));
    await sendEmail({ ...passwordReset({ link: link.toString() }), to: [user.email] }, "contrasena");
  }
  return { ok: true, message: t.login.forgotSent };
}

export async function updatePassword(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const t = getAdminDictionary(await getAdminLang());
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");

  const token = (await cookies()).get(SESSION_COOKIE)?.value ?? "";
  const check = await passwordChangeCheck(token, user.id);
  if (check.needsCurrent) {
    // 5 intentos con la contraseña actual equivocada cada 15 minutos.
    const key = `cuenta-actual:${user.id}`;
    if (tooManyFailures(key, 5, LOGIN_WINDOW)) return { ok: false, error: t.login.tooMany };
    const current = String(form.get("current") ?? "");
    if (!current || current.length > PASSWORD_MAX || !(await verifyPassword(current, check.currentHash ?? DUMMY_HASH))) {
      recordFailure(key);
      return { ok: false, error: t.account.wrongCurrent };
    }
  }

  const password = String(form.get("password") ?? "");
  if (password.length < PASSWORD_MIN || password.length > PASSWORD_MAX) return { ok: false, error: t.account.tooShort };
  if (password !== String(form.get("confirm") ?? "")) return { ok: false, error: t.account.mismatch };

  // Se cierran las demás sesiones abiertas con la contraseña anterior; esta sigue.
  await setPassword(user.id, await hashPassword(password), token);
  // Vuelve a armar la página: el siguiente cambio ya pide la contraseña actual.
  refresh();
  return { ok: true, message: t.account.saved };
}

export async function setAdminLang(lang: string) {
  (await cookies()).set(ADMIN_LANG_COOKIE, lang === "en" ? "en" : "es", {
    path: "/admin",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365,
  });
}
