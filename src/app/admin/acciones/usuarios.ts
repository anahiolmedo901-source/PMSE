"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { ADMIN_ROLES, guardAction, isRole, type ActionResult, type Role } from "@/lib/admin/auth";
import { getAdminDictionary, getAdminLang } from "@/lib/admin/textos";
import { canChangeRole } from "@/lib/admin/usuarios";
import { listPanelUsers } from "@/lib/admin/usuarios-datos";
import { isEmailConfigured, sendEmail } from "@/lib/email/enviar";
import { inviteToPanel } from "@/lib/email/plantillas";
import { site } from "@/lib/site";
import { createServiceClient } from "@/lib/supabase/server";

export type InviteResult =
  | { ok: true; message: string; link: string; emailed: boolean }
  | { ok: false; error: string };

/**
 * Da acceso al panel: crea la cuenta si no existe, le pone el perfil y genera un enlace
 * de un solo uso (1 hora) para crear la contraseña. Lo manda por correo si Resend está
 * configurado y lo devuelve para copiarlo. Solo administradores.
 */
export async function inviteUser(form: FormData): Promise<InviteResult> {
  const t = getAdminDictionary(await getAdminLang());
  const ctx = await guardAction(ADMIN_ROLES);
  if (!ctx) return { ok: false, error: t.common.noPermission };

  const email = z.email().max(200).safeParse(String(form.get("email") ?? "").trim().toLowerCase());
  const role = form.get("role");
  if (!email.success || !isRole(role)) return { ok: false, error: t.users.invalid };

  const db = createServiceClient();
  if (!db) return { ok: false, error: t.common.error };

  const existing = (await listPanelUsers()).find((u) => u.email === email.data);
  if (existing?.role) return { ok: false, error: t.users.alreadyHasAccess };

  let userId = existing?.id;
  if (!userId) {
    const created = await db.auth.admin.createUser({ email: email.data, email_confirm: true });
    if (created.error || !created.data.user) return { ok: false, error: t.common.error };
    userId = created.data.user.id;
  }

  const { error: roleError } = await db.from("profiles").update({ role }).eq("id", userId);
  if (roleError) return { ok: false, error: t.common.error };

  const generated = await db.auth.admin.generateLink({ type: "recovery", email: email.data });
  if (generated.error) return { ok: false, error: t.common.error };
  const link = new URL("/admin/auth/confirm", site.url);
  link.searchParams.set("token_hash", generated.data.properties.hashed_token);
  link.searchParams.set("type", "recovery");
  link.searchParams.set("next", "/admin/cuenta");

  let emailed = false;
  if (isEmailConfigured()) {
    const mail = inviteToPanel({ link: link.toString(), roleLabel: getAdminDictionary("es").roles[role], invitedBy: ctx.user.name });
    emailed = await sendEmail({ ...mail, to: [email.data] }, "invitacion");
  }

  refresh();
  return { ok: true, message: emailed ? t.users.invitedEmailed : t.users.invitedCopy, link: link.toString(), emailed };
}

/** Cambia el perfil de alguien o le quita el acceso (role = ""). Solo administradores. */
export async function setUserRole(form: FormData): Promise<ActionResult> {
  const t = getAdminDictionary(await getAdminLang());
  const ctx = await guardAction(ADMIN_ROLES);
  if (!ctx) return { ok: false, error: t.common.noPermission };

  const targetId = String(form.get("id") ?? "");
  const raw = form.get("role");
  const newRole: Role | null = raw === "" ? null : isRole(raw) ? raw : null;
  if (!z.uuid().safeParse(targetId).success || (raw !== "" && !isRole(raw))) return { ok: false, error: t.common.error };

  const db = createServiceClient();
  if (!db) return { ok: false, error: t.common.error };

  const users = await listPanelUsers();
  const target = users.find((u) => u.id === targetId);
  if (!target) return { ok: false, error: t.common.error };

  const problem = canChangeRole({
    actorId: ctx.user.id,
    targetId,
    targetRole: target.role,
    newRole,
    adminCount: users.filter((u) => u.role === "admin").length,
  });
  if (problem) return { ok: false, error: t.users[problem === "self" ? "errorSelf" : "errorLastAdmin"] };

  const { error } = await db.from("profiles").update({ role: newRole }).eq("id", targetId);
  if (error) return { ok: false, error: t.common.error };

  refresh();
  return { ok: true, message: newRole ? t.common.saved : t.users.removed };
}
