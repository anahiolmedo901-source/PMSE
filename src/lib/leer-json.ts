import "server-only";

/** Los formularios públicos mandan unos pocos KB; más que esto se rechaza sin leerlo todo. */
const MAX_BYTES = 32 * 1024;

export type JsonBody = { ok: true; body: unknown } | { ok: false; status: 400 | 413 };

/** Lee el cuerpo JSON de una petición con un límite de tamaño. */
export async function readJsonBody(request: Request, maxBytes = MAX_BYTES): Promise<JsonBody> {
  const declared = Number(request.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > maxBytes) return { ok: false, status: 413 };
  if (!request.body) return { ok: false, status: 400 };

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      return { ok: false, status: 413 };
    }
    chunks.push(value);
  }
  try {
    return { ok: true, body: JSON.parse(Buffer.concat(chunks).toString("utf8")) };
  } catch {
    return { ok: false, status: 400 };
  }
}
