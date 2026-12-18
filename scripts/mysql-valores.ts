/*
 * Convierte filas de Supabase (PostgreSQL) en INSERT para MySQL / MariaDB.
 * Lo usa scripts/mysql-exportar.ts; aparte para poder probarlo.
 */

/** Fecha de Postgres ("2026-12-16T10:00:00.123+00:00") → DATETIME en UTC ("2026-12-16 10:00:00.123"). */
export function sqlDate(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) throw new Error(`fecha inválida: ${value}`);
  return d.toISOString().replace("T", " ").replace("Z", "");
}

/** Texto entre comillas simples, con las secuencias que MySQL y MariaDB interpretan escapadas. */
export function sqlString(value: string): string {
  const escaped = value.replace(/[\0\b\t\n\r\x1a"'\\]/g, (c) => {
    switch (c) {
      case "\0":
        return "\\0";
      case "\b":
        return "\\b";
      case "\t":
        return "\\t";
      case "\n":
        return "\\n";
      case "\r":
        return "\\r";
      case "\x1a":
        return "\\Z";
      default:
        return `\\${c}`;
    }
  });
  return `'${escaped}'`;
}

/** Un valor de la fila. Columnas *_at = fechas; listas y objetos = JSON. */
export function sqlValue(column: string, value: unknown): string {
  if (value === null || value === undefined) return "NULL";
  if (typeof value === "boolean") return value ? "1" : "0";
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new Error(`${column}: número inválido`);
    return String(value);
  }
  if (typeof value === "object") return sqlString(JSON.stringify(value));
  if (typeof value === "string" && column.endsWith("_at")) return sqlString(sqlDate(value));
  return sqlString(String(value));
}

/** INSERT de varias filas con las columnas indicadas (las que no estén en la fila van como NULL). */
export function sqlInsert(table: string, columns: string[], rows: Record<string, unknown>[]): string {
  if (rows.length === 0) return `-- ${table}: sin filas\n`;
  const cols = columns.map((c) => `\`${c}\``).join(", ");
  const values = rows.map((r) => `  (${columns.map((c) => sqlValue(c, r[c])).join(", ")})`).join(",\n");
  return `INSERT INTO \`${table}\` (${cols}) VALUES\n${values};\n`;
}

/** Número del folio "PMSE-2026-0012" → 12, para que el siguiente folio continúe la cuenta. */
export function folioSeq(folio: string): number | null {
  const m = /-(\d+)$/.exec(folio);
  return m ? Number(m[1]) : null;
}
