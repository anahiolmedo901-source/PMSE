import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseAnonKey, supabaseUrl } from "./config";

const options = { auth: { persistSession: false, autoRefreshToken: false } };

/** Cliente con la clave pública: respeta RLS, solo ve lo publicado. */
export function createPublicClient() {
  return createClient(supabaseUrl, supabaseAnonKey, options);
}

/**
 * Cliente con la service role key: se salta RLS. Solo para rutas del servidor
 * que ya validaron los datos (cotizaciones). Nunca importarlo en un componente de cliente.
 */
export function createServiceClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !key) return null;
  return createClient(supabaseUrl, key, options);
}
