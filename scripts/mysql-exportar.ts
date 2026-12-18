/*
 * Exporta todos los datos de Supabase a un archivo para MySQL / MariaDB:
 * catálogo, fotos (rutas), carrusel, secciones, ajustes, cotizaciones y usuarios del panel.
 *
 *   npm run mysql:exportar                → mysql/datos.sql
 *   npm run mysql:exportar -- otro.sql
 *
 * Después, en phpMyAdmin: importar primero mysql/esquema.sql y luego este archivo.
 * El archivo lleva datos de clientes (cotizaciones) y correos del panel: no se sube a GitHub.
 * Las contraseñas no se pueden exportar: cada usuario define la suya en el panel nuevo.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { folioSeq, sqlInsert } from "./mysql-valores.ts";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en .env.local.");
  process.exit(1);
}
const out = path.resolve(process.argv[2] ?? path.join("mysql", "datos.sql"));
const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

async function all(table: string): Promise<Record<string, unknown>[]> {
  const rows: Record<string, unknown>[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from(table).select("*").range(from, from + 999);
    if (error) throw new Error(`${table}: ${error.message}`);
    rows.push(...data);
    if (data.length < 1000) return rows;
  }
}

/** Mismas columnas que mysql/esquema.sql, en ese orden. */
const COLUMNS: Record<string, string[]> = {
  site_settings: ["id", "company", "phone_office", "phone_mobile", "email", "street", "city", "region", "postal_code", "hours", "socials", "notify_emails", "seo_title_es", "seo_title_en", "seo_description_es", "seo_description_en", "updated_at"],
  categories: ["id", "name_es", "name_en", "tag_es", "tag_en", "description_es", "description_en", "image_path", "sort_order", "is_active", "created_at", "updated_at"],
  products: ["id", "category_id", "slug", "sku", "brand", "name_es", "name_en", "summary_es", "summary_en", "specs_es", "specs_en", "apps_es", "apps_en", "incl_es", "incl_en", "kpis", "condition", "availability", "price_public", "show_price", "datasheet_path", "featured", "status", "sort_order", "deleted_at", "created_at", "updated_at"],
  product_images: ["id", "product_id", "path", "alt_es", "alt_en", "sort_order", "created_at"],
  hero_slides: ["id", "key", "title_es", "title_en", "desc_es", "desc_en", "image_desktop", "image_mobile", "alt_es", "alt_en", "cta_label_es", "cta_label_en", "cta_href", "starts_at", "ends_at", "sort_order", "is_active", "created_at", "updated_at"],
  services: ["id", "icon", "title_es", "title_en", "desc_es", "desc_en", "sort_order", "is_active", "created_at", "updated_at"],
  page_sections: ["key", "content", "is_visible", "sort_order", "updated_at"],
  users: ["id", "email", "full_name", "role", "created_at", "updated_at"],
  quote_requests: ["id", "seq", "folio", "name", "company", "client_type", "email", "phone", "notes", "locale", "status", "internal_notes", "assigned_to", "created_at", "updated_at"],
  quote_items: ["id", "quote_id", "product_id", "product_name", "sku", "qty"],
  media: ["id", "bucket", "path", "mime_type", "size_bytes", "alt_es", "alt_en", "uploaded_by", "created_at"],
};

// Usuarios del panel: perfil (rol) + correo de Supabase Auth.
const profiles = await all("profiles");
const emails = new Map<string, string>();
for (let page = 1; ; page++) {
  const { data, error } = await db.auth.admin.listUsers({ page, perPage: 1000 });
  if (error) throw new Error(`usuarios: ${error.message}`);
  for (const u of data.users) if (u.email) emails.set(u.id, u.email);
  if (data.users.length < 1000) break;
}
const users = profiles
  .filter((p) => emails.has(p.id as string))
  .map((p) => ({ ...p, email: emails.get(p.id as string) }));

const settings = (await all("site_settings")).map((s) => ({ ...s, id: 1 }));

// Cotizaciones: el número del folio pasa a seq para que los nuevos sigan la cuenta.
let next = 1;
const quotes = (await all("quote_requests"))
  .sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)))
  .map((q) => {
    const seq = folioSeq(String(q.folio)) ?? next;
    next = Math.max(next, seq + 1);
    return { ...q, seq };
  });

const tables: [string, Record<string, unknown>[]][] = [
  ["users", users],
  ["site_settings", settings],
  ["categories", await all("categories")],
  ["products", await all("products")],
  ["product_images", await all("product_images")],
  ["hero_slides", await all("hero_slides")],
  ["services", await all("services")],
  ["page_sections", await all("page_sections")],
  ["quote_requests", quotes],
  ["quote_items", await all("quote_items")],
  ["media", await all("media")],
];

const parts = [
  `-- PMSE · Datos exportados de Supabase el ${new Date().toISOString()}`,
  "-- Importar en phpMyAdmin DESPUÉS de mysql/esquema.sql. Contiene datos de clientes: no compartir.",
  "SET NAMES utf8mb4;",
  "SET time_zone = '+00:00';",
  "SET FOREIGN_KEY_CHECKS = 0;",
  "START TRANSACTION;",
  "",
  ...tables.map(([table, rows]) => sqlInsert(table, COLUMNS[table], rows)),
  "COMMIT;",
  "SET FOREIGN_KEY_CHECKS = 1;",
  "",
];

mkdirSync(path.dirname(out), { recursive: true });
writeFileSync(out, parts.join("\n"), "utf8");
console.log(`Listo: ${out}`);
for (const [table, rows] of tables) console.log(`  ${table.padEnd(15)} ${rows.length}`);
