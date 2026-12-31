/** Productos por página en el catálogo y en las páginas de marca y categoría. */
export const PER_PAGE = 50;

export const pageCountOf = (total: number) => Math.max(1, Math.ceil(total / PER_PAGE));

/** Número de página de una dirección (/es/catalogo/pagina/3 → 3); 1 si no trae. */
export function pageFromPath(pathname: string): number {
  const m = /\/(?:pagina|page)\/(\d+)\/?$/.exec(pathname);
  return m ? Math.max(1, Number(m[1])) : 1;
}

/** Números a mostrar: primera, última y las vecinas de la actual; null es un salto («…»). */
export function pageNumbers(current: number, total: number): (number | null)[] {
  const near = Array.from({ length: total }, (_, i) => i + 1).filter((n) => n === 1 || n === total || Math.abs(n - current) <= 1);
  return near.flatMap((n, i) => (i > 0 && n - near[i - 1] > 1 ? [null, n] : [n]));
}
