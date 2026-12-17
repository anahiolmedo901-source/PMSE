/*
 * Da acceso al panel a una persona y genera un enlace de un solo uso para
 * que ponga su contraseña. No manda correos: el enlace se imprime aquí.
 *
 *   npm run admin:acceso -- correo@empresa.com [rol] [url-del-sitio]
 *
 * rol: admin (por defecto), editor, sales o viewer.
 * url-del-sitio: por defecto http://localhost:3000
 * El enlace vence en 1 hora. Lee las claves de .env.local.
 */
import { createClient } from "@supabase/supabase-js";

const [email, role = "admin", base = "http://localhost:3000"] = process.argv.slice(2);
const ROLES = ["admin", "editor", "sales", "viewer"];

if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !ROLES.includes(role)) {
  console.error("Uso: npm run admin:acceso -- correo@empresa.com [admin|editor|sales|viewer] [url]");
  process.exit(1);
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en .env.local.");
  process.exit(1);
}

const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

// 1. Crear el usuario si no existe (el perfil se crea solo con el trigger).
const created = await supabase.auth.admin.createUser({ email, email_confirm: true });
if (created.error && !/already|registered|exists/i.test(created.error.message)) {
  console.error(`No se pudo crear el usuario: ${created.error.message}`);
  process.exit(1);
}

// 2. Enlace de un solo uso para poner contraseña.
const link = await supabase.auth.admin.generateLink({ type: "recovery", email });
if (link.error) {
  console.error(`No se pudo generar el enlace: ${link.error.message}`);
  process.exit(1);
}

// 3. Rol en el panel.
const { error: roleError } = await supabase.from("profiles").update({ role }).eq("id", link.data.user.id);
if (roleError) {
  console.error(`No se pudo asignar el rol: ${roleError.message}`);
  process.exit(1);
}

const target = new URL("/admin/auth/confirm", base);
target.searchParams.set("token_hash", link.data.properties.hashed_token);
target.searchParams.set("type", "recovery");
target.searchParams.set("next", "/admin/cuenta");

console.log(`Acceso listo: ${email} · rol ${role}`);
console.log("Abre este enlace (un solo uso, vence en 1 hora) y pon tu contraseña:");
console.log(target.toString());
