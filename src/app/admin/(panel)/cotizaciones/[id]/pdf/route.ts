import { z } from "zod";
import { QUOTE_ROLES, getCurrentUser } from "@/lib/admin/auth";
import { getQuoteAdmin } from "@/lib/admin/datos";
import { buildQuotePdf } from "@/lib/cotizacion-pdf";

/**
 * PDF de la cotización, solo para el equipo con acceso a cotizaciones.
 * ?idioma=es|en cambia el idioma (por defecto, el del cliente); ?descargar=1 lo baja como archivo.
 */
export async function GET(request: Request, { params }: RouteContext<"/admin/cotizaciones/[id]/pdf">) {
  const user = await getCurrentUser();
  if (!user?.role || !QUOTE_ROLES.includes(user.role)) return new Response("No autorizado", { status: 401 });

  const { id } = await params;
  if (!z.uuid().safeParse(id).success) return new Response("No encontrada", { status: 404 });
  const q = await getQuoteAdmin(id);
  if (!q) return new Response("No encontrada", { status: 404 });

  const url = new URL(request.url);
  const idioma = url.searchParams.get("idioma");
  const lang = idioma === "es" || idioma === "en" ? idioma : q.locale === "en" ? "en" : "es";
  const pdf = await buildQuotePdf({ ...q, items: q.quote_items }, lang);
  const file = `${lang === "es" ? "Cotizacion" : "Quote"}-${q.folio}.pdf`.replace(/[^\w.-]/g, "_");

  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Length": String(pdf.length),
      "Content-Disposition": `${url.searchParams.get("descargar") ? "attachment" : "inline"}; filename="${file}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex",
    },
  });
}
