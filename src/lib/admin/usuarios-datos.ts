import "server-only";
import { createServiceClient } from "@/lib/supabase/server";
import { isRole, type Role } from "./auth";

export interface PanelUserRow {
  id: string;
  email: string;
  name: string;
  role: Role | null;
  lastSignIn: string | null;
  createdAt: string;
}

/**
 * Cuentas del panel con su correo y perfil. Usa la clave de servicio (los correos
 * viven en Supabase Auth); quien llame debe haber comprobado antes el permiso.
 */
export async function listPanelUsers(): Promise<PanelUserRow[]> {
  const db = createServiceClient();
  if (!db) return [];

  const users: { id: string; email?: string; last_sign_in_at?: string | null; created_at: string }[] = [];
  for (let page = 1; ; page++) {
    const { data, error } = await db.auth.admin.listUsers({ page, perPage: 200 });
    if (error) {
      console.error(`[usuarios] no se pudo listar: ${error.message}`);
      return [];
    }
    users.push(...data.users);
    if (data.users.length < 200) break;
  }

  const { data: profiles, error } = await db.from("profiles").select("id, full_name, role");
  if (error) {
    console.error(`[usuarios] no se pudieron leer los perfiles: ${error.message}`);
    return [];
  }
  const byId = new Map(profiles.map((p) => [p.id as string, p]));

  return users
    .map((u) => {
      const profile = byId.get(u.id);
      return {
        id: u.id,
        email: (u.email ?? "").toLowerCase(),
        name: (profile?.full_name as string | null) || "",
        role: isRole(profile?.role) ? profile.role : null,
        lastSignIn: u.last_sign_in_at ?? null,
        createdAt: u.created_at,
      };
    })
    .sort((a, b) => Number(b.role !== null) - Number(a.role !== null) || a.email.localeCompare(b.email));
}
