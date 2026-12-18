import { imageContentType } from "@/lib/fotos-rutas";
import { readStoredImage } from "@/lib/fotos";

/** Sirve las fotos guardadas en la carpeta del servidor (UPLOADS_DIR). */
export async function GET(_request: Request, { params }: RouteContext<"/fotos/[...ruta]">) {
  const { ruta } = await params;
  const relative = ruta.join("/");
  const type = imageContentType(relative);
  const data = type ? await readStoredImage(relative) : null;
  if (!type || !data) return new Response("No encontrada", { status: 404 });

  // Las fotos subidas llevan la fecha en el nombre y nunca cambian: se guardan un año.
  const immutable = /\/\d{13}-[^/]+$/.test(`/${relative}`);
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": type,
      "Content-Length": String(data.length),
      "Cache-Control": immutable ? "public, max-age=31536000, immutable" : "public, max-age=86400",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
