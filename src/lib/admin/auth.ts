import "server-only";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { cache } from "react";
import { userForSession } from "./datos";
import { PANEL_ROLES, SESSION_COOKIE, type Role } from "./roles";

export { ADMIN_ROLES, CATALOG_ROLES, PANEL_ROLES, QUOTE_ROLES, ROLES, SESSION_COOKIE, isRole, type Role } from "./roles";

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  /** null = sin acceso al panel. */
  role: Role | null;
}

/** Usuario que ya pasó requireRole: siempre tiene perfil. */
export type PanelUser = AdminUser & { role: Role };

/** Usuario con sesión y su rol. Una sola consulta por petición. */
export const getCurrentUser = cache(async (): Promise<AdminUser | null> => {
  // El panel siempre se arma en cada petición (lee la base con datos al día).
  await connection();
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const user = await userForSession(token);
  if (!user) return null;
  return { id: user.id, email: user.email, name: user.name, role: user.role };
});

/** Para páginas: sin sesión → login; sin el rol → al resumen. */
export async function requireRole(allowed: Role[] = PANEL_ROLES): Promise<PanelUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  const { role } = user;
  if (!role) redirect("/admin/login?error=sin-acceso");
  if (!allowed.includes(role)) redirect("/admin");
  return { ...user, role };
}

export type ActionResult = { ok: true; message?: string; id?: string } | { ok: false; error: string; fields?: string[] };

/** Para acciones del servidor: devuelve quién hace el cambio si su rol alcanza. */
export async function guardAction(allowed: Role[]): Promise<{ user: PanelUser } | null> {
  const user = await getCurrentUser();
  if (!user?.role || !allowed.includes(user.role)) return null;
  return { user: { ...user, role: user.role } };
}
