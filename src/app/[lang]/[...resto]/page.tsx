import { notFound } from "next/navigation";

/*
 * Cualquier dirección que no existe dentro de /es o /en (por ejemplo /es/xyz) muestra
 * la página «no encontrada» del sitio, con encabezado y pie, en lugar de la genérica.
 */
// Siempre responde 404: no hay navegación instantánea que validar.
export const instant = false;

export default function CatchAll() {
  notFound();
}
