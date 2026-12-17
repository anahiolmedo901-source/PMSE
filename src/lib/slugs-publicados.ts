/**
 * Saber rápido si un equipo está publicado, para responder 404 real a fichas que no existen.
 * Guarda la lista en memoria: la renueva si tiene más de maxAgeMs y, si no encuentra un
 * equipo, vuelve a consultar (como mucho cada minRefreshMs) por si se acaba de publicar.
 * Si la consulta falla, deja pasar: la página misma muestra «no encontrado».
 */
export function createSlugChecker(
  fetchSlugs: () => Promise<string[]>,
  { now = Date.now, minRefreshMs = 5_000, maxAgeMs = 60_000 } = {},
) {
  let slugs: Set<string> | null = null;
  let fetchedAt = -Infinity;
  let pending: Promise<void> | null = null;

  const refresh = () => {
    pending ??= fetchSlugs()
      .then((list) => {
        slugs = new Set(list);
        fetchedAt = now();
      })
      .catch(() => {
        // Sin conexión: se conserva la lista anterior (o ninguna).
        fetchedAt = now();
      })
      .finally(() => {
        pending = null;
      });
    return pending;
  };

  return async function isPublished(slug: string): Promise<boolean> {
    const age = now() - fetchedAt;
    if (!slugs || age > maxAgeMs) await refresh();
    else if (!slugs.has(slug) && age > minRefreshMs) await refresh();
    return slugs ? slugs.has(slug) : true;
  };
}
