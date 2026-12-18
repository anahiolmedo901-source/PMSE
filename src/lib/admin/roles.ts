/** Cookie de la sesión del panel: un código al azar; la base guarda solo su huella. */
export const SESSION_COOKIE = "pmse_panel";

/** admin: todo el panel. manager (gerente): catálogo, carrusel, secciones y cotizaciones. */
export type Role = "admin" | "manager";
export const ROLES: Role[] = ["admin", "manager"];

/** Roles que pueden editar catálogo, carrusel y secciones. */
export const CATALOG_ROLES: Role[] = ["admin", "manager"];
/** Roles que pueden ver y atender cotizaciones. */
export const QUOTE_ROLES: Role[] = ["admin", "manager"];
/** Roles con acceso al panel. */
export const PANEL_ROLES: Role[] = ["admin", "manager"];
/** Solo administración: usuarios y ajustes. */
export const ADMIN_ROLES: Role[] = ["admin"];

export function isRole(value: unknown): value is Role {
  return ROLES.includes(value as Role);
}
