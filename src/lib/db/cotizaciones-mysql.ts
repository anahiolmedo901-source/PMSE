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
  items: { slug: string; name: string; sku: string; qty: number }[];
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
      `INSERT INTO quote_requests (id, name, company, client_type, email, phone, notes, locale)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, q.name, q.company, q.clientType, q.email, q.phone, q.notes, q.locale],
    );
    const folio = folioFor(res.insertId);
    await conn.query("UPDATE quote_requests SET folio = ? WHERE id = ?", [folio, id]);

    if (q.items.length > 0) {
      const [rows] = await conn.query<RowDataPacket[]>("SELECT id, slug FROM products WHERE slug IN (?)", [
        q.items.map((i) => i.slug),
      ]);
      const ids = new Map(rows.map((r) => [r.slug as string, r.id as string]));
      await conn.query("INSERT INTO quote_items (id, quote_id, product_id, product_name, sku, qty) VALUES ?", [
        q.items.map((i) => [randomUUID(), id, ids.get(i.slug) ?? null, i.name, i.sku, i.qty]),
      ]);
    }
    return { id, folio };
  });
}
