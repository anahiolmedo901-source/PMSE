import "server-only";
import mysql, { type Pool, type PoolConnection, type RowDataPacket } from "mysql2/promise";

/*
 * Conexión a MySQL / MariaDB (Hostinger, XAMPP).
 * DATABASE_URL=mysql://usuario:contraseña@host:3306/base   (solo en .env.local o en el servidor)
 * Sin DATABASE_URL el sitio sigue con Supabase o con los datos locales.
 */

export const isMysqlConfigured = Boolean(process.env.DATABASE_URL);

const g = globalThis as typeof globalThis & { __pmsePool?: Pool };

export function getPool(): Pool {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL no está configurada");
  if (!g.__pmsePool) {
    const pool = mysql.createPool({
      uri: process.env.DATABASE_URL,
      charset: "utf8mb4",
      timezone: "Z",
      connectionLimit: 5,
      decimalNumbers: true,
      // TINYINT(1) es un sí/no: llega como true/false en vez de 1/0.
      typeCast(field, next) {
        if (field.type === "TINY" && field.length === 1) {
          const v = field.string();
          return v === null ? null : v === "1";
        }
        return next();
      },
    });
    // Fechas en UTC, igual que en Supabase.
    pool.pool.on("connection", (conn) => conn.query("SET time_zone = '+00:00'"));
    g.__pmsePool = pool;
  }
  return g.__pmsePool;
}

export async function query<T extends RowDataPacket>(sql: string, params: unknown[] = []): Promise<T[]> {
  const [rows] = await getPool().query<T[]>(sql, params);
  return rows;
}

/** Ejecuta varias operaciones juntas: si una falla, no queda nada a medias. */
export async function transaction<T>(fn: (conn: PoolConnection) => Promise<T>): Promise<T> {
  const conn = await getPool().getConnection();
  try {
    await conn.beginTransaction();
    const result = await fn(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

/** MariaDB guarda JSON como texto y MySQL lo entrega ya convertido: aquí quedan iguales. */
export function json<T>(value: unknown, fallback: T): T {
  if (value === null || value === undefined) return fallback;
  if (typeof value !== "string") return value as T;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}
