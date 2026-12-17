import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { supabaseAnonKey, supabaseUrl } from "./config";

/**
 * Cliente con la sesión de quien entró al panel (cookies).
 * Usa la clave pública, así que la base aplica RLS según su rol.
 * connection(): lo que depende de la sesión se genera en cada petición, nunca de antemano
 * (Supabase lee la hora para revisar si el token venció).
 */
export async function createSessionClient() {
  await connection();
  const store = await cookies();
  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list) store.set(name, value, options);
        } catch {
          // Desde un componente de servidor no se pueden escribir cookies;
          // el proxy ya renovó la sesión en esta misma petición.
        }
      },
    },
  });
}
