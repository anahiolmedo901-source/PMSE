import type { Role } from "./roles";

export type RoleChangeError = "self" | "lastAdmin";

/**
 * Reglas para cambiar el perfil de alguien (null = quitar acceso):
 * nadie se cambia a sí mismo y el sitio nunca se queda sin administradores.
 */
export function canChangeRole(input: {
  actorId: string;
  targetId: string;
  targetRole: Role | null;
  newRole: Role | null;
  adminCount: number;
}): RoleChangeError | null {
  if (input.actorId === input.targetId) return "self";
  if (input.targetRole === "admin" && input.newRole !== "admin" && input.adminCount <= 1) return "lastAdmin";
  return null;
}
