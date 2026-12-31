import "server-only";
import { randomUUID } from "node:crypto";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { getPool, json, query, transaction } from "@/lib/db/mysql";
import { INVITE_HOURS, LINK_HOURS, newToken, SESSION_DAYS, tokenHash } from "./credenciales";
import { parsePricing, type Pricing } from "@/lib/cotizacion-precios";
import type { Role } from "./roles";

/*
 * Todo lo que el panel lee y escribe en MySQL / MariaDB.
 * Los permisos se revisan antes (requireRole / guardAction); aquí solo van las consultas.
 * Las fechas salen como texto ISO, igual que las entregaba Supabase.
 */

const iso = (d: Date | string | null) => (d === null ? null : new Date(d).toISOString());
const isRole = (v: unknown): v is Role => v === "admin" || v === "manager";

async function exec(sql: string, params: unknown[] = []) {
  const [res] = await getPool().query<ResultSetHeader>(sql, params);
  return res;
}

/** Historial de cambios del panel (lo que antes hacían los triggers de Supabase). */
export async function logChange(actor: string | null, action: "insert" | "update" | "delete", table: string, rowId: string, data?: unknown) {
  try {
    await exec("INSERT INTO audit_log (actor, action, table_name, row_id, new_data) VALUES (?, ?, ?, ?, ?)", [
      actor,
      action,
      table,
      rowId,
      data === undefined ? null : JSON.stringify(data),
    ]);
  } catch (err) {
    // El historial nunca debe impedir guardar el cambio.
    console.error("[historial]", err instanceof Error ? err.message : err);
  }
}

// ---------------------------------------------------------------------------
// Usuarios, sesiones y enlaces de un solo uso
// ---------------------------------------------------------------------------

export interface UserRecord {
  id: string;
  email: string;
  name: string;
  role: Role | null;
  passwordHash: string | null;
}

function toUser(r: RowDataPacket): UserRecord {
  return {
    id: r.id,
    email: r.email,
    name: r.full_name || r.email,
    role: isRole(r.role) ? r.role : null,
    passwordHash: r.password_hash ?? null,
  };
}

export async function findUserByEmail(email: string): Promise<UserRecord | null> {
  const [row] = await query("SELECT id, email, full_name, role, password_hash FROM users WHERE email = ?", [email.toLowerCase()]);
  return row ? toUser(row) : null;
}

export async function createSession(userId: string, fromLink = false): Promise<{ token: string; expires: Date }> {
  const token = newToken();
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await exec("INSERT INTO sessions (token_hash, user_id, expires_at, from_link) VALUES (?, ?, ?, ?)", [
    tokenHash(token),
    userId,
    expires,
    fromLink,
  ]);
  await exec("UPDATE users SET last_sign_in_at = UTC_TIMESTAMP(3) WHERE id = ?", [userId]);
  // De paso se limpian las sesiones vencidas.
  await exec("DELETE FROM sessions WHERE expires_at < UTC_TIMESTAMP(3)");
  return { token, expires };
}

export async function userForSession(token: string): Promise<UserRecord | null> {
  const [row] = await query(
    `SELECT u.id, u.email, u.full_name, u.role, NULL AS password_hash
       FROM sessions s JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = ? AND s.expires_at > UTC_TIMESTAMP(3)`,
    [tokenHash(token)],
  );
  return row ? toUser(row) : null;
}

export async function deleteSession(token: string) {
  await exec("DELETE FROM sessions WHERE token_hash = ?", [tokenHash(token)]);
}

/** Cambia la contraseña y cierra las demás sesiones de esa persona. */
export async function setPassword(userId: string, passwordHash: string, keepToken?: string) {
  const keep = keepToken ? tokenHash(keepToken) : "";
  await exec("UPDATE users SET password_hash = ? WHERE id = ?", [passwordHash, userId]);
  await exec("DELETE FROM sessions WHERE user_id = ? AND token_hash <> ?", [userId, keep]);
  // El permiso del enlace se usa una vez: el siguiente cambio ya pide la contraseña actual.
  await exec("UPDATE sessions SET from_link = 0 WHERE token_hash = ?", [keep]);
}

/**
 * Para cambiar la contraseña se pide la actual, salvo que la cuenta aún no tenga
 * (invitación) o que la sesión se haya abierto con un enlace hace menos de 30 minutos.
 * Así, quien use una sesión olvidada abierta no puede quedarse con la cuenta.
 */
export async function passwordChangeCheck(token: string, userId: string): Promise<{ needsCurrent: boolean; currentHash: string | null }> {
  const [row] = await query(
    `SELECT u.password_hash, s.from_link = 1 AND s.created_at > UTC_TIMESTAMP(3) - INTERVAL 30 MINUTE AS link_ok
       FROM sessions s JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = ? AND s.user_id = ?`,
    [tokenHash(token), userId],
  );
  const currentHash = (row?.password_hash as string | null | undefined) ?? null;
  return { needsCurrent: Boolean(currentHash) && !row?.link_ok, currentHash };
}

export async function createPasswordToken(userId: string, purpose: "invite" | "recovery"): Promise<string> {
  const token = newToken();
  const hours = purpose === "invite" ? INVITE_HOURS : LINK_HOURS;
  await exec("UPDATE password_tokens SET used_at = UTC_TIMESTAMP(3) WHERE user_id = ? AND used_at IS NULL", [userId]);
  await exec("INSERT INTO password_tokens (token_hash, user_id, purpose, expires_at) VALUES (?, ?, ?, ?)", [
    tokenHash(token),
    userId,
    purpose,
    new Date(Date.now() + hours * 60 * 60 * 1000),
  ]);
  return token;
}

/** Usa el enlace (una sola vez). Devuelve a quién pertenece, o null si venció o ya se usó. */
export async function consumePasswordToken(token: string): Promise<string | null> {
  return transaction(async (conn) => {
    const [rows] = await conn.query<RowDataPacket[]>(
      `SELECT user_id FROM password_tokens
        WHERE token_hash = ? AND used_at IS NULL AND expires_at > UTC_TIMESTAMP(3) FOR UPDATE`,
      [tokenHash(token)],
    );
    if (rows.length === 0) return null;
    await conn.query("UPDATE password_tokens SET used_at = UTC_TIMESTAMP(3) WHERE token_hash = ?", [tokenHash(token)]);
    return rows[0].user_id as string;
  });
}

export interface PanelUserRow {
  id: string;
  email: string;
  name: string;
  role: Role | null;
  lastSignIn: string | null;
  createdAt: string;
}

export async function listUsers(): Promise<PanelUserRow[]> {
  const rows = await query("SELECT id, email, full_name, role, last_sign_in_at, created_at FROM users");
  return rows
    .map((r) => ({
      id: r.id as string,
      email: (r.email as string).toLowerCase(),
      name: (r.full_name as string | null) || "",
      role: isRole(r.role) ? r.role : null,
      lastSignIn: iso(r.last_sign_in_at),
      createdAt: iso(r.created_at)!,
    }))
    .sort((a, b) => Number(b.role !== null) - Number(a.role !== null) || a.email.localeCompare(b.email));
}

/** Crea la cuenta (sin contraseña) o devuelve la que ya existe con ese correo. */
export async function ensureUser(email: string): Promise<string> {
  const existing = await findUserByEmail(email);
  if (existing) return existing.id;
  const id = randomUUID();
  await exec("INSERT INTO users (id, email) VALUES (?, ?)", [id, email.toLowerCase()]);
  return id;
}

export async function setUserRole(id: string, role: Role | null, actor: string) {
  await exec("UPDATE users SET role = ? WHERE id = ?", [role, id]);
  // Sin acceso: se cierran sus sesiones al momento.
  if (!role) await exec("DELETE FROM sessions WHERE user_id = ?", [id]);
  await logChange(actor, "update", "users", id, { role });
}

// ---------------------------------------------------------------------------
// Catálogo
// ---------------------------------------------------------------------------

export async function listCategoriesAdmin() {
  return (await query("SELECT id, name_es, name_en FROM categories ORDER BY sort_order, id")).map((c) => ({
    id: c.id as string,
    name_es: c.name_es as string,
    name_en: c.name_en as string | null,
  }));
}

export const PRODUCT_SORTS = ["categoria", "az", "recientes", "orden"] as const;
export type ProductSort = (typeof PRODUCT_SORTS)[number];

export interface ProductListFilter {
  /** true = solo archivados (retirados del sitio o borrados). */
  archived?: boolean;
  /** Texto a buscar en nombre, SKU, marca o dirección. */
  q?: string;
  category?: string;
  status?: "published" | "draft";
  sort?: ProductSort;
}

export interface ProductListRow {
  id: string;
  slug: string;
  sku: string;
  brand: string | null;
  name_es: string;
  name_en: string | null;
  summary_en: string | null;
  status: string;
  featured: boolean;
  category_id: string;
  updated_at: string;
  /** Foto principal (la primera del orden), para reconocer el producto en la lista. */
  image_path: string | null;
}

/** Productos del panel: activos (publicados y borradores) o archivados, con búsqueda y orden. */
export async function listProductsAdmin(filter: ProductListFilter = {}): Promise<ProductListRow[]> {
  const where = [
    filter.archived ? "(p.status = 'archived' OR p.deleted_at IS NOT NULL)" : "(p.status <> 'archived' AND p.deleted_at IS NULL)",
  ];
  const params: unknown[] = [];
  const q = filter.q?.trim();
  if (q) {
    const like = `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
    where.push("(p.name_es LIKE ? OR p.name_en LIKE ? OR p.sku LIKE ? OR p.brand LIKE ? OR p.slug LIKE ?)");
    params.push(like, like, like, like, like);
  }
  if (filter.category) {
    where.push("p.category_id = ?");
    params.push(filter.category);
  }
  if (filter.status && !filter.archived) {
    where.push("p.status = ?");
    params.push(filter.status);
  }
  const order = {
    categoria: "c.sort_order, c.id, p.name_es",
    az: "p.name_es, p.sku",
    recientes: "p.updated_at DESC",
    orden: "p.sort_order, p.slug",
  }[filter.sort ?? "categoria"];
  const rows = await query(
    `SELECT p.id, p.slug, p.sku, p.brand, p.name_es, p.name_en, p.summary_en, p.status, p.featured, p.category_id, p.updated_at, p.deleted_at,
            (SELECT i.path FROM product_images i WHERE i.product_id = p.id ORDER BY i.sort_order LIMIT 1) AS image_path
       FROM products p LEFT JOIN categories c ON c.id = p.category_id
      WHERE ${where.join(" AND ")}
      ORDER BY ${order}`,
    params,
  );
  return rows.map((p) => ({
    id: p.id as string,
    slug: p.slug as string,
    sku: p.sku as string,
    brand: (p.brand as string | null) ?? null,
    name_es: p.name_es as string,
    name_en: p.name_en as string | null,
    summary_en: p.summary_en as string | null,
    status: p.deleted_at ? "archived" : (p.status as string),
    featured: Boolean(p.featured),
    category_id: p.category_id as string,
    updated_at: iso(p.updated_at)!,
    image_path: (p.image_path as string | null) ?? null,
  }));
}

/** Cuántos productos hay activos y archivados (para las pestañas). */
export async function countProductsAdmin(): Promise<{ active: number; archived: number }> {
  const [r] = await query(
    `SELECT SUM(status <> 'archived' AND deleted_at IS NULL) AS active,
            SUM(status = 'archived' OR deleted_at IS NOT NULL) AS archived
       FROM products`,
  );
  return { active: Number(r?.active ?? 0), archived: Number(r?.archived ?? 0) };
}

export async function getProductAdmin(id: string) {
  const [p] = await query("SELECT * FROM products WHERE id = ? AND deleted_at IS NULL", [id]);
  if (!p) return null;
  const images = await query("SELECT id, path, sort_order FROM product_images WHERE product_id = ? ORDER BY sort_order", [id]);
  return {
    id: p.id as string,
    slug: p.slug as string,
    sku: p.sku as string,
    category_id: p.category_id as string,
    condition: p.condition as "new" | "refurbished" | "used",
    availability: p.availability as "available" | "on_order" | "sold",
    status: p.status as "draft" | "published" | "archived",
    featured: Boolean(p.featured),
    sort_order: p.sort_order as number,
    price_public: p.price_public == null ? null : Number(p.price_public),
    show_price: Boolean(p.show_price),
    name_es: p.name_es as string,
    name_en: p.name_en as string | null,
    summary_es: p.summary_es as string | null,
    summary_en: p.summary_en as string | null,
    description_es: (p.description_es as string | null) ?? null,
    description_en: (p.description_en as string | null) ?? null,
    specs_es: json<string[]>(p.specs_es, []),
    specs_en: json<string[]>(p.specs_en, []),
    apps_es: json<string[]>(p.apps_es, []),
    apps_en: json<string[]>(p.apps_en, []),
    incl_es: json<string[]>(p.incl_es, []),
    incl_en: json<string[]>(p.incl_en, []),
    kpis: json<Record<string, { es?: string; en?: string }>>(p.kpis, {}),
    product_images: images.map((i) => ({ id: i.id as string, path: i.path as string, sort_order: i.sort_order as number })),
  };
}

export interface ProductRow {
  slug: string;
  sku: string;
  category_id: string;
  condition: string;
  availability: string;
  status: string;
  featured: boolean;
  sort_order: number;
  price_public: number | null;
  show_price: boolean;
  name_es: string;
  name_en: string | null;
  summary_es: string | null;
  summary_en: string | null;
  description_es: string | null;
  description_en: string | null;
  specs_es: string[];
  specs_en: string[];
  apps_es: string[];
  apps_en: string[];
  incl_es: string[];
  incl_en: string[];
  kpis: unknown;
}

const JSON_COLUMNS = new Set(["specs_es", "specs_en", "apps_es", "apps_en", "incl_es", "incl_en", "kpis"]);

/** Guarda un producto. "duplicate" = ya hay otro con ese slug o SKU. */
export async function saveProductRow(id: string | null, row: ProductRow, actor: string): Promise<{ id: string } | "duplicate"> {
  const cols = Object.keys(row) as (keyof ProductRow)[];
  const values = cols.map((c) => (JSON_COLUMNS.has(c) ? JSON.stringify(row[c]) : row[c]));
  const isNew = !id;
  try {
    if (id) {
      const res = await exec(`UPDATE products SET ${cols.map((c) => `\`${c}\` = ?`).join(", ")} WHERE id = ? AND deleted_at IS NULL`, [
        ...values,
        id,
      ]);
      if (res.affectedRows === 0) throw new Error("producto no encontrado");
    } else {
      id = randomUUID();
      await exec(`INSERT INTO products (id, ${cols.map((c) => `\`${c}\``).join(", ")}) VALUES (?, ${cols.map(() => "?").join(", ")})`, [
        id,
        ...values,
      ]);
    }
  } catch (err) {
    if ((err as { errno?: number }).errno === 1062) return "duplicate";
    throw err;
  }
  await logChange(actor, isNew ? "insert" : "update", "products", id, row);
  return { id };
}

export async function archiveProductRow(id: string, actor: string) {
  await exec("UPDATE products SET status = 'archived', featured = 0 WHERE id = ?", [id]);
  await logChange(actor, "update", "products", id, { status: "archived" });
}

/** Saca un producto de Archivados. Vuelve como borrador: se publica a mano después de revisarlo. */
export async function restoreProductRow(id: string, actor: string): Promise<boolean> {
  const res = await exec(
    "UPDATE products SET status = 'draft', deleted_at = NULL WHERE id = ? AND (status = 'archived' OR deleted_at IS NOT NULL)",
    [id],
  );
  if (res.affectedRows === 0) return false;
  await logChange(actor, "update", "products", id, { status: "draft", restored: true });
  return true;
}

/**
 * Borra para siempre un producto archivado (y sus fotos, por la llave en cascada).
 * Solo si está archivado y el SKU escrito coincide. Devuelve las rutas de sus fotos para
 * borrar los archivos. Las cotizaciones guardan su propia copia del nombre y el SKU.
 */
export async function deleteProductForeverRow(id: string, sku: string, actor: string): Promise<string[] | null> {
  return transaction(async (conn) => {
    const [rows] = await conn.query<RowDataPacket[]>(
      "SELECT sku, name_es FROM products WHERE id = ? AND (status = 'archived' OR deleted_at IS NOT NULL) FOR UPDATE",
      [id],
    );
    const p = rows[0];
    if (!p || String(p.sku).trim().toLowerCase() !== sku.trim().toLowerCase()) return null;
    const [imgs] = await conn.query<RowDataPacket[]>("SELECT path FROM product_images WHERE product_id = ?", [id]);
    await conn.query("DELETE FROM products WHERE id = ?", [id]);
    await logChange(actor, "delete", "products", id, { sku: p.sku, name_es: p.name_es });
    return imgs.map((i) => i.path as string);
  });
}

export async function addProductImageRow(productId: string, path: string, actor: string) {
  const [last] = await query("SELECT MAX(sort_order) AS m FROM product_images WHERE product_id = ?", [productId]);
  const id = randomUUID();
  await exec("INSERT INTO product_images (id, product_id, path, sort_order) VALUES (?, ?, ?, ?)", [
    id,
    productId,
    path,
    ((last?.m as number | null) ?? -1) + 1,
  ]);
  await logChange(actor, "insert", "product_images", id, { product_id: productId, path });
}

/**
 * ¿Alguna fila sigue usando esta foto? Las categorías reutilizan fotos de los equipos,
 * así que antes de borrar el archivo hay que comprobar que nadie más lo muestra.
 */
export async function isImageInUse(path: string): Promise<boolean> {
  const [row] = await query(
    `SELECT 1 AS n FROM product_images WHERE path = ?
     UNION ALL SELECT 1 FROM categories WHERE image_path = ?
     UNION ALL SELECT 1 FROM hero_slides WHERE image_desktop = ? OR image_mobile = ?
     LIMIT 1`,
    [path, path, path, path],
  );
  return Boolean(row);
}

/** Borra la foto y devuelve su ruta (para borrar también el archivo). */
export async function deleteProductImageRow(imageId: string, actor: string): Promise<string | null> {
  const [img] = await query("SELECT path FROM product_images WHERE id = ?", [imageId]);
  if (!img) return null;
  await exec("DELETE FROM product_images WHERE id = ?", [imageId]);
  await logChange(actor, "delete", "product_images", imageId, { path: img.path });
  return img.path as string;
}

/** Pone una foto como principal (la primera del orden). */
export async function setMainImageRow(imageId: string, actor: string): Promise<boolean> {
  const [img] = await query("SELECT product_id FROM product_images WHERE id = ?", [imageId]);
  if (!img) return false;
  const [first] = await query("SELECT MIN(sort_order) AS m FROM product_images WHERE product_id = ?", [img.product_id]);
  await exec("UPDATE product_images SET sort_order = ? WHERE id = ?", [((first?.m as number | null) ?? 0) - 1, imageId]);
  await logChange(actor, "update", "product_images", imageId, { main: true });
  return true;
}

// ---------------------------------------------------------------------------
// Carrusel y secciones
// ---------------------------------------------------------------------------

export async function listSlidesAdmin() {
  return (
    await query("SELECT id, title_es, title_en, desc_es, desc_en, image_desktop, sort_order, is_active FROM hero_slides ORDER BY sort_order")
  ).map((s) => ({ ...s, is_active: Boolean(s.is_active) }) as {
    id: string;
    title_es: string;
    title_en: string | null;
    desc_es: string | null;
    desc_en: string | null;
    image_desktop: string | null;
    sort_order: number;
    is_active: boolean;
  });
}

export interface SlideRow {
  title_es: string;
  title_en: string | null;
  desc_es: string | null;
  desc_en: string | null;
  sort_order: number;
  is_active: boolean;
}

export async function saveSlideRow(id: string | null, row: SlideRow, actor: string): Promise<string | null> {
  const cols = Object.keys(row) as (keyof SlideRow)[];
  const values = cols.map((c) => row[c]);
  const isNew = !id;
  if (id) {
    const [exists] = await query("SELECT id FROM hero_slides WHERE id = ?", [id]);
    if (!exists) return null;
    await exec(`UPDATE hero_slides SET ${cols.map((c) => `\`${c}\` = ?`).join(", ")} WHERE id = ?`, [...values, id]);
  } else {
    id = randomUUID();
    await exec(`INSERT INTO hero_slides (id, ${cols.map((c) => `\`${c}\``).join(", ")}) VALUES (?, ${cols.map(() => "?").join(", ")})`, [
      id,
      ...values,
    ]);
  }
  await logChange(actor, isNew ? "insert" : "update", "hero_slides", id, row);
  return id;
}

export async function toggleSlideRow(id: string, active: boolean, actor: string) {
  await exec("UPDATE hero_slides SET is_active = ? WHERE id = ?", [active, id]);
  await logChange(actor, "update", "hero_slides", id, { is_active: active });
}

/** Borra la diapositiva y devuelve la ruta de su imagen. */
export async function deleteSlideRow(id: string, actor: string): Promise<string | null> {
  const [slide] = await query("SELECT image_desktop FROM hero_slides WHERE id = ?", [id]);
  await exec("DELETE FROM hero_slides WHERE id = ?", [id]);
  await logChange(actor, "delete", "hero_slides", id);
  return (slide?.image_desktop as string | null) ?? null;
}

/** Cambia la imagen y devuelve la anterior. undefined = la diapositiva no existe. */
export async function setSlideImageRow(id: string, path: string, actor: string): Promise<string | null | undefined> {
  const [slide] = await query("SELECT image_desktop FROM hero_slides WHERE id = ?", [id]);
  if (!slide) return undefined;
  await exec("UPDATE hero_slides SET image_desktop = ?, image_mobile = ? WHERE id = ?", [path, path, id]);
  await logChange(actor, "update", "hero_slides", id, { image_desktop: path });
  return (slide.image_desktop as string | null) ?? null;
}

export async function listSectionsAdmin() {
  return (await query("SELECT `key`, is_visible, sort_order FROM page_sections ORDER BY sort_order")).map((r) => ({
    key: r.key as string,
    is_visible: Boolean(r.is_visible),
  }));
}

export async function setSectionVisibleRow(key: string, visible: boolean, actor: string) {
  await exec("UPDATE page_sections SET is_visible = ? WHERE `key` = ?", [visible, key]);
  await logChange(actor, "update", "page_sections", key, { is_visible: visible });
}

// ---------------------------------------------------------------------------
// Cotizaciones
// ---------------------------------------------------------------------------

async function itemsFor(quoteIds: string[]) {
  if (quoteIds.length === 0) return new Map<string, RowDataPacket[]>();
  const rows = await query(
    `SELECT i.id, i.quote_id, i.product_name, i.sku, i.qty, p.id AS product_id, p.slug AS product_slug,
            (SELECT im.path FROM product_images im WHERE im.product_id = p.id ORDER BY im.sort_order LIMIT 1) AS image_path
       FROM quote_items i LEFT JOIN products p ON p.id = i.product_id
      WHERE i.quote_id IN (?) ORDER BY i.product_name`,
    [quoteIds],
  );
  const map = new Map<string, RowDataPacket[]>();
  for (const r of rows) map.set(r.quote_id, [...(map.get(r.quote_id) ?? []), r]);
  return map;
}

export async function listQuotesAdmin(status?: string, limit = 200) {
  const rows = await query(
    `SELECT id, folio, name, company, phone, status, created_at FROM quote_requests
      ${status ? "WHERE status = ?" : ""} ORDER BY created_at DESC LIMIT ?`,
    status ? [status, limit] : [limit],
  );
  const items = await itemsFor(rows.map((r) => r.id));
  return rows.map((r) => ({
    id: r.id as string,
    folio: r.folio as string,
    name: r.name as string,
    company: r.company as string,
    phone: r.phone as string,
    status: r.status as string,
    created_at: iso(r.created_at)!,
    quote_items: (items.get(r.id) ?? []).map((i) => ({ product_name: i.product_name as string, qty: i.qty as number })),
  }));
}

export async function getQuoteAdmin(id: string) {
  const [q] = await query("SELECT * FROM quote_requests WHERE id = ?", [id]);
  if (!q) return null;
  const items = (await itemsFor([id])).get(id) ?? [];
  return {
    ...(q as Record<string, unknown>),
    created_at: iso(q.created_at)!,
    updated_at: iso(q.updated_at)!,
    pricing: parsePricing(q.pricing),
    quote_items: items.map((i) => ({
      id: i.id as string,
      product_name: i.product_name as string,
      sku: i.sku as string | null,
      qty: i.qty as number,
      image_path: (i.image_path as string | null) ?? null,
      products: i.product_id ? { id: i.product_id as string, slug: i.product_slug as string } : null,
    })),
  } as unknown as {
    id: string;
    folio: string;
    name: string;
    company: string;
    client_type: string;
    email: string;
    phone: string;
    notes: string | null;
    locale: string;
    status: string;
    internal_notes: string | null;
    created_at: string;
    pricing: Pricing | null;
    quote_items: { id: string; product_name: string; sku: string | null; qty: number; image_path: string | null; products: { id: string; slug: string } | null }[];
  };
}

export async function updateQuoteRow(id: string, status: string, internalNotes: string | null, actor: string) {
  await exec("UPDATE quote_requests SET status = ?, internal_notes = ? WHERE id = ?", [status, internalNotes, id]);
  await logChange(actor, "update", "quote_requests", id, { status });
}

/** Guarda los precios de la cotización. La primera vez que se cotiza, pasa de «Nueva» a «En revisión». */
export async function saveQuotePricingRow(id: string, pricing: Pricing, actor: string): Promise<boolean> {
  const res = await exec(
    "UPDATE quote_requests SET pricing = ?, status = IF(status = 'new', 'reviewing', status) WHERE id = ?",
    [JSON.stringify(pricing), id],
  );
  if (res.affectedRows === 0) return false;
  await logChange(actor, "update", "quote_requests", id, { pricing: { currency: pricing.currency } });
  return true;
}

/** Marca la cotización como enviada al cliente (estado «Cotizada»), si aún no avanzó más. */
export async function markQuoteSentRow(id: string, actor: string) {
  await exec("UPDATE quote_requests SET status = IF(status IN ('new', 'reviewing'), 'quoted', status) WHERE id = ?", [id]);
  await logChange(actor, "update", "quote_requests", id, { pdf_sent: true });
}

/**
 * Guarda la edición de una cotización: datos del cliente y equipos, todo junto.
 * Los artículos que se quitan se borran y su precio guardado también; los que siguen conservan su precio.
 */
export async function updateQuoteFullRow(
  id: string,
  q: { name: string; company: string; clientType: string; email: string; phone: string; notes: string | null; locale: string },
  rows: { id?: string; slug: string | null; name: string; sku: string | null; qty: number; keepProduct?: boolean }[],
  actor: string,
) {
  await transaction(async (conn) => {
    await conn.query(
      "UPDATE quote_requests SET name = ?, company = ?, client_type = ?, email = ?, phone = ?, notes = ?, locale = ? WHERE id = ?",
      [q.name, q.company, q.clientType, q.email, q.phone, q.notes, q.locale, id],
    );
    const slugs = rows.filter((r) => r.slug && !r.keepProduct).map((r) => r.slug as string);
    const productIds = new Map<string, string>();
    if (slugs.length > 0) {
      const [found] = await conn.query<RowDataPacket[]>("SELECT id, slug FROM products WHERE slug IN (?)", [slugs]);
      for (const r of found) productIds.set(r.slug as string, r.id as string);
    }
    const keep = rows.filter((r) => r.id).map((r) => r.id as string);
    await conn.query(`DELETE FROM quote_items WHERE quote_id = ?${keep.length ? " AND id NOT IN (?)" : ""}`, keep.length ? [id, keep] : [id]);
    for (const r of rows) {
      if (r.id && r.keepProduct) {
        await conn.query("UPDATE quote_items SET qty = ? WHERE id = ? AND quote_id = ?", [r.qty, r.id, id]);
      } else if (r.id) {
        await conn.query("UPDATE quote_items SET product_id = ?, product_name = ?, sku = ?, qty = ? WHERE id = ? AND quote_id = ?", [
          (r.slug && productIds.get(r.slug)) || null, r.name, r.sku, r.qty, r.id, id,
        ]);
      } else {
        await conn.query("INSERT INTO quote_items (id, quote_id, product_id, product_name, sku, qty) VALUES (?, ?, ?, ?, ?, ?)", [
          randomUUID(), id, (r.slug && productIds.get(r.slug)) || null, r.name, r.sku, r.qty,
        ]);
      }
    }
    // Precios de artículos que ya no están: fuera.
    const [[row]] = await conn.query<RowDataPacket[]>("SELECT pricing FROM quote_requests WHERE id = ?", [id]);
    const pricing = parsePricing(row?.pricing);
    if (pricing) {
      const ids = new Set(keep);
      pricing.items = Object.fromEntries(Object.entries(pricing.items).filter(([k]) => ids.has(k)));
      await conn.query("UPDATE quote_requests SET pricing = ? WHERE id = ?", [JSON.stringify(pricing), id]);
    }
  });
  await logChange(actor, "update", "quote_requests", id, { edited: true, items: rows.length });
}

/** Borra la cotización (sus artículos se borran con ella). Devuelve el folio, o null si no existía. */
export async function deleteQuoteRow(id: string, actor: string): Promise<string | null> {
  const [q] = await query("SELECT folio FROM quote_requests WHERE id = ?", [id]);
  if (!q) return null;
  await exec("DELETE FROM quote_requests WHERE id = ?", [id]);
  await logChange(actor, "delete", "quote_requests", id, { folio: q.folio });
  return q.folio as string;
}

export async function countNewQuotes(): Promise<number> {
  const [r] = await query("SELECT COUNT(*) AS n FROM quote_requests WHERE status = 'new'");
  return Number(r?.n ?? 0);
}

/** Datos del resumen (dashboard). */
export async function dashboardData(withQuotes: boolean) {
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const [products, [slides], quotes30, recent, newCount] = await Promise.all([
    query("SELECT name_en, summary_en FROM products WHERE status = 'published' AND deleted_at IS NULL"),
    query("SELECT COUNT(*) AS n FROM hero_slides WHERE is_active = 1"),
    withQuotes ? query("SELECT status, created_at FROM quote_requests WHERE created_at >= ?", [since]) : Promise.resolve([]),
    withQuotes ? listQuotesAdmin(undefined, 5) : Promise.resolve([]),
    withQuotes ? countNewQuotes() : Promise.resolve(0),
  ]);
  return {
    products: products.map((p) => ({ name_en: p.name_en as string | null, summary_en: p.summary_en as string | null })),
    activeSlides: Number(slides?.n ?? 0),
    quotes30: quotes30.map((q) => ({ status: q.status as string, created_at: iso(q.created_at)! })),
    recent,
    newCount,
  };
}

// ---------------------------------------------------------------------------
// Ajustes
// ---------------------------------------------------------------------------

export async function getNotifyEmailsSetting(): Promise<string[]> {
  const [row] = await query("SELECT notify_emails FROM site_settings WHERE id = 1");
  return json<string[]>(row?.notify_emails, []);
}

export async function saveNotifyEmailsSetting(emails: string[], actor: string) {
  await exec("UPDATE site_settings SET notify_emails = ? WHERE id = 1", [JSON.stringify(emails)]);
  await logChange(actor, "update", "site_settings", "1", { notify_emails: emails });
}
