/*
 * Crea (o actualiza) una cuenta del panel en MySQL / MariaDB con su contraseña.
 * Sirve para el primer administrador y para recuperar el acceso si nadie puede entrar.
 *
 *   npm run admin:crear -- correo@empresa.com [admin|manager] ["Nombre completo"]
 *
 * Pide la contraseña dos veces sin mostrarla. Lee DATABASE_URL de .env.local.
 * Si la cuenta ya existe le cambia la contraseña y el perfil, y cierra sus sesiones abiertas.
 */
import { randomUUID } from "node:crypto";
import { createInterface } from "node:readline";
import mysql from "mysql2/promise";
import { hashPassword, PASSWORD_MAX, PASSWORD_MIN } from "../src/lib/admin/credenciales.ts";

const [rawEmail, role = "admin", fullName] = process.argv.slice(2);
const email = (rawEmail ?? "").trim().toLowerCase();

if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !["admin", "manager"].includes(role)) {
  console.error('Uso: npm run admin:crear -- correo@empresa.com [admin|manager] ["Nombre completo"]');
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  console.error("Falta DATABASE_URL en .env.local (mysql://usuario:contraseña@servidor:3306/base).");
  process.exit(1);
}

/** Lee una línea sin mostrar lo que se escribe. Si la entrada viene de un archivo, la lee tal cual. */
function ask(question: string): Promise<string> {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY });
    if (process.stdin.isTTY) {
      const write = (rl as unknown as { _writeToOutput: (s: string) => void })._writeToOutput.bind(rl);
      (rl as unknown as { _writeToOutput: (s: string) => void })._writeToOutput = (s: string) =>
        write(s.startsWith(question) ? s : s.replace(/[^\r\n]/g, ""));
    }
    rl.question(question, (answer) => {
      rl.close();
      if (process.stdin.isTTY) process.stdout.write("\n");
      resolve(answer);
    });
  });
}

const lines = process.stdin.isTTY ? null : (await import("node:fs")).readFileSync(0, "utf8").split(/\r?\n/);
const password = lines ? lines[0] ?? "" : await ask("Contraseña nueva: ");
const confirm = lines ? lines[1] ?? "" : await ask("Repítela: ");

if (password.length < PASSWORD_MIN || password.length > PASSWORD_MAX) {
  console.error(`La contraseña debe tener entre ${PASSWORD_MIN} y ${PASSWORD_MAX} caracteres.`);
  process.exit(1);
}
if (password !== confirm) {
  console.error("Las contraseñas no coinciden.");
  process.exit(1);
}

const db = await mysql.createConnection({ uri: process.env.DATABASE_URL, charset: "utf8mb4" });
try {
  const hash = await hashPassword(password);
  const [rows] = await db.query<mysql.RowDataPacket[]>("SELECT id FROM users WHERE email = ?", [email]);
  if (rows.length > 0) {
    const id = rows[0].id as string;
    await db.query("UPDATE users SET password_hash = ?, role = ?, full_name = COALESCE(?, full_name) WHERE id = ?", [hash, role, fullName ?? null, id]);
    await db.query("DELETE FROM sessions WHERE user_id = ?", [id]);
    console.log(`Listo: se actualizó la cuenta ${email} (${role}). Ya puede entrar en /admin/login.`);
  } else {
    await db.query("INSERT INTO users (id, email, password_hash, full_name, role) VALUES (?, ?, ?, ?, ?)", [
      randomUUID(),
      email,
      hash,
      fullName ?? null,
      role,
    ]);
    console.log(`Listo: se creó la cuenta ${email} (${role}). Ya puede entrar en /admin/login.`);
  }
} finally {
  await db.end();
}
