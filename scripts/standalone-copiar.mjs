/*
 * Después de `next build`: si la compilación es «standalone» (Hostinger la activa por su
 * cuenta), copia public/ y .next/static/ junto al servidor. Next no los copia solo y,
 * sin ellos, el sitio se vería sin estilos ni imágenes. En Vercel o en local no hace nada.
 */
import { cpSync, existsSync } from "node:fs";

const destino = ".next/standalone";
if (existsSync(destino)) {
  if (existsSync("public")) cpSync("public", `${destino}/public`, { recursive: true });
  cpSync(".next/static", `${destino}/.next/static`, { recursive: true });
  console.log("Compilación standalone: public/ y .next/static/ copiados.");
}
