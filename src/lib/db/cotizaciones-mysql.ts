import "server-only";
import { randomUUID } from "node:crypto";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { transaction } from "./mysql";

export interface NewQuote {
  name: string;
  company: string;
  clientType: string;
  email: string;
  phone: string;
  notes: string | null;
  locale: string;
  /** Sin slug: equipo escrito a mano (captura del panel), sin producto del catálogo. */
  items: { slug: string | null; name: string; sku: string | null; qty: number }[];
  /** Nota interna inicial (por ejemplo, «Capturada en el panel por …»). */
  internalNotes?: string | null;
}

/** Año del folio en hora de California, como en Supabase. */
export function folioFor(seq: number, date = new Date()): string {
  const year = new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", year: "numeric" }).format(date);
  return `PMSE-${year}-${String(seq).padStart(4, "0")}`;
}

/** Guarda la cotización y sus equipos juntos: si algo falla, no queda nada a medias. */
export async function saveQuoteMysql(q: NewQuote): Promise<{ id: string; folio: string }> {
  return transaction(async (conn) => {
    const id = randomUUID();
    const [res] = await conn.query<ResultSetHeader>(
      `INSERT INTO quote_requests (id, name, company, client_type, email, phone, notes, locale, internal_notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, q.name, q.company, q.clientType, q.email, q.phone, q.notes, q.locale, q.internalNotes ?? null],
    );
    const folio = folioFor(res.insertId);
    await conn.query("UPDATE quote_requests SET folio = ? WHERE id = ?", [folio, id]);

    if (q.items.length > 0) {
      const slugs = q.items.map((i) => i.slug).filter((s): s is string => !!s);
      const ids = new Map<string, string>();
      if (slugs.length > 0) {
        const [rows] = await conn.query<RowDataPacket[]>("SELECT id, slug FROM products WHERE slug IN (?)", [slugs]);
        for (const r of rows) ids.set(r.slug as string, r.id as string);
      }
      await conn.query("INSERT INTO quote_items (id, quote_id, product_id, product_name, sku, qty) VALUES ?", [
        q.items.map((i) => [randomUUID(), id, (i.slug && ids.get(i.slug)) || null, i.name, i.sku || null, i.qty]),
      ]);
    }
    return { id, folio };
  });
}
