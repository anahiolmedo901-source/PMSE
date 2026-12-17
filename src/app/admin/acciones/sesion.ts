"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getCurrentUser, PANEL_ROLES, type ActionResult } from "@/lib/admin/auth";
import { ADMIN_LANG_COOKIE, getAdminDictionary, getAdminLang } from "@/lib/admin/textos";
import { site } from "@/lib/site";
import { createSessionClient } from "@/lib/supabase/session";

const credentials = z.object({
  email: z.email().max(200),
  password: z.string().min(1).max(200),
});

export async function signIn(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const t = getAdminDictionary(await getAdminLang());
  const parsed = credentials.safeParse({ email: form.get("email"), password: form.get("password") });
  if (!parsed.success) return { ok: false, error: t.login.error };

  const supabase = await createSessionClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { ok: false, error: t.login.error };

  const user = await getCurrentUser();
  if (!user?.role || !PANEL_ROLES.includes(user.role)) {
    await supabase.auth.signOut();
    return { ok: false, error: t.login.noAccess };
  }
  redirect("/admin");
}

export async function signOut() {
  const supabase = await createSessionClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

/** Manda el correo para poner una contraseña nueva. Siempre responde igual, exista o no el correo. */
export async function requestPasswordReset(email: string): Promise<ActionResult> {
  const t = getAdminDictionary(await getAdminLang());
  const parsed = z.email().max(200).safeParse(email);
  if (!parsed.success) return { ok: false, error: t.login.forgotNeedEmail };

  // La dirección sale de la configuración, no del encabezado Host de la petición.
  const supabase = await createSessionClient();
  await supabase.auth.resetPasswordForEmail(parsed.data, {
    redirectTo: `${site.url}/admin/auth/confirm?next=/admin/cuenta`,
  });
  return { ok: true, message: t.login.forgotSent };
}

export async function updatePassword(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const t = getAdminDictionary(await getAdminLang());
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");

  const password = String(form.get("password") ?? "");
  if (password.length < 10 || password.length > 200) return { ok: false, error: t.account.tooShort };
  if (password !== String(form.get("confirm") ?? "")) return { ok: false, error: t.account.mismatch };

  const supabase = await createSessionClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { ok: false, error: error.message };
  return { ok: true, message: t.account.saved };
}

export async function setAdminLang(lang: string) {
  (await cookies()).set(ADMIN_LANG_COOKIE, lang === "en" ? "en" : "es", {
    path: "/admin",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365,
  });
}
