import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createSessionClient } from "@/lib/supabase/session";

export type Role = "admin" | "editor" | "sales" | "viewer";

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: Role;
}

/** Roles que pueden editar catálogo, carrusel y secciones (igual que is_staff() en la base). */
export const CATALOG_ROLES: Role[] = ["admin", "editor"];
/** Roles que pueden ver y atender cotizaciones (igual que can_manage_quotes()). */
export const QUOTE_ROLES: Role[] = ["admin", "sales"];
/** Roles con acceso al panel. */
export const PANEL_ROLES: Role[] = ["admin", "editor", "sales"];

/** Usuario con sesión y su rol. Una sola consulta por petición. */
export const getCurrentUser = cache(async (): Promise<AdminUser | null> => {
  const supabase = await createSessionClient();
  // getUser() valida el token con Supabase; no se confía solo en la cookie.
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", data.user.id)
    .maybeSingle();

  return {
    id: data.user.id,
    email: data.user.email ?? "",
    name: profile?.full_name || data.user.email || "",
    role: (profile?.role as Role | undefined) ?? "viewer",
  };
});

/** Para páginas: sin sesión → login; sin el rol → al resumen. */
export async function requireRole(allowed: Role[] = PANEL_ROLES): Promise<AdminUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  if (!PANEL_ROLES.includes(user.role)) redirect("/admin/login?error=sin-acceso");
  if (!allowed.includes(user.role)) redirect("/admin");
  return user;
}

export type ActionResult = { ok: true; message?: string; id?: string } | { ok: false; error: string };

/**
 * Para acciones del servidor: devuelve el cliente con sesión si el rol alcanza.
 * La base vuelve a comprobar el rol con RLS; esto solo da un error claro antes.
 */
export async function guardAction(allowed: Role[]) {
  const user = await getCurrentUser();
  if (!user || !allowed.includes(user.role)) return null;
  return { user, supabase: await createSessionClient() };
}
