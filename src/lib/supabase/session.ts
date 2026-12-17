import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseAnonKey, supabaseUrl } from "./config";

/**
 * Cliente con la sesión de quien entró al panel (cookies).
 * Usa la clave pública, así que la base aplica RLS según su rol.
 */
export async function createSessionClient() {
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
