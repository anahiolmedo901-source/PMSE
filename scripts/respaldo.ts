/*
 * Copia de seguridad completa de PMSE en tu computadora:
 * estructura de la base, roles, datos (productos, cotizaciones, usuarios del panel…)
 * y las fotos del almacenamiento.
 *
 *   npm run respaldo                 → ../Respaldos/PMSE-AAAA-MM-DD/
 *   npm run respaldo -- C:/otra/carpeta
 *
 * Necesita Docker Desktop abierto (la CLI de Supabase lo usa para pg_dump)
 * y las claves de .env.local. No borra nada en Supabase.
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const BUCKET = "catalogo";
const today = new Date().toISOString().slice(0, 10);
const out = path.resolve(process.argv[2] ?? path.join("..", "Respaldos", `PMSE-${today}`));

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key || !process.env.SUPABASE_DB_PASSWORD) {
  console.error("Faltan NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY o SUPABASE_DB_PASSWORD en .env.local.");
  process.exit(1);
}

mkdirSync(path.join(out, "fotos"), { recursive: true });
console.log(`Guardando en ${out}`);

// 1. Base de datos (siempre el proyecto enlazado en Supabase, nunca uno local).
const dumps: [string, string[]][] = [
  ["esquema.sql", []],
  ["roles.sql", ["--role-only"]],
  ["datos.sql", ["--data-only", "--use-copy"]],
];
for (const [file, flags] of dumps) {
  const target = path.join(out, file);
  const args = ["--yes", "supabase", "db", "dump", "--remote", ...flags, "-f", JSON.stringify(target)];
  const r = spawnSync("npx", args, { stdio: ["ignore", "ignore", "pipe"], shell: true, encoding: "utf8" });
  if (r.status !== 0) {
    console.error(`No se pudo crear ${file}:\n${r.stderr?.trim()}`);
    process.exit(1);
  }
  console.log(`  ✓ ${file}`);
}

// 2. Fotos del almacenamiento.
const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

async function listAll(prefix: string): Promise<string[]> {
  const files: string[] = [];
  for (let offset = 0; ; offset += 100) {
    const { data, error } = await supabase.storage.from(BUCKET).list(prefix, { limit: 100, offset });
    if (error) throw error;
    for (const item of data) {
      const full = prefix ? `${prefix}/${item.name}` : item.name;
      // Las carpetas no tienen id.
      if (item.id) files.push(full);
      else files.push(...(await listAll(full)));
    }
    if (data.length < 100) return files;
  }
}

const files = await listAll("");
for (const file of files) {
  const { data, error } = await supabase.storage.from(BUCKET).download(file);
  if (error) {
    console.error(`  ✗ ${file}: ${error.message}`);
    process.exitCode = 1;
    continue;
  }
  const target = path.join(out, "fotos", ...file.split("/"));
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, Buffer.from(await data.arrayBuffer()));
}
console.log(`  ✓ ${files.length} foto(s)`);

writeFileSync(
  path.join(out, "LEEME.txt"),
  `Respaldo de PMSE (Supabase, proyecto ${new URL(url).hostname.split(".")[0]}) del ${today}.

esquema.sql  tablas, funciones, reglas de seguridad (RLS) y triggers
roles.sql    roles de la base
datos.sql    contenido: catálogo, carrusel, secciones, cotizaciones, ajustes y usuarios del panel
fotos/       archivos del almacenamiento "${BUCKET}", con las mismas carpetas

Para restaurar en un proyecto nuevo, ver docs/RESPALDOS.md del repositorio.
Estos archivos contienen datos de clientes: guárdalos en un lugar privado.
`,
);
console.log("Listo.");
