/*
 * Lista de cotización guardada en el navegador (localStorage).
 * Es como el carrito de una tienda, pero sin pago: solo junta los equipos
 * que el cliente quiere cotizar.
 */

export interface QuoteItem {
  slug: string;
  qty: number;
}

const KEY = "pmse.quote.v1";
const EMPTY: QuoteItem[] = [];
const listeners = new Set<() => void>();
let cache: QuoteItem[] | null = null;

function parse(raw: string | null): QuoteItem[] {
  if (!raw) return EMPTY;
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return EMPTY;
    return data
      .filter(
        (x): x is QuoteItem =>
          typeof x === "object" &&
          x !== null &&
          typeof (x as QuoteItem).slug === "string" &&
          Number.isInteger((x as QuoteItem).qty) &&
          (x as QuoteItem).qty > 0,
      )
      .map((x) => ({ slug: x.slug, qty: Math.min(x.qty, 99) }));
  } catch {
    return EMPTY;
  }
}

function read(): QuoteItem[] {
  if (cache === null) {
    try {
      cache = parse(window.localStorage.getItem(KEY));
    } catch {
      cache = EMPTY;
    }
  }
  return cache;
}

function write(next: QuoteItem[]) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Sin almacenamiento (modo privado): la lista vive solo en esta pestaña.
  }
  listeners.forEach((listener) => listener());
}

export const quoteStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    const onStorage = (event: StorageEvent) => {
      if (event.key === KEY) {
        cache = null;
        listener();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  },
  getSnapshot: read,
  getServerSnapshot: () => EMPTY,
  add(slug: string) {
    const items = read();
    const found = items.find((i) => i.slug === slug);
    write(
      found
        ? items.map((i) => (i.slug === slug ? { ...i, qty: Math.min(i.qty + 1, 99) } : i))
        : [...items, { slug, qty: 1 }],
    );
  },
  setQty(slug: string, qty: number) {
    if (qty < 1) return quoteStore.remove(slug);
    write(read().map((i) => (i.slug === slug ? { ...i, qty: Math.min(qty, 99) } : i)));
  },
  remove(slug: string) {
    write(read().filter((i) => i.slug !== slug));
  },
  clear() {
    write(EMPTY);
  },
};
