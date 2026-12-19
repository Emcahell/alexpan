/**
 * Configuración de Supabase para el navegador.
 *
 * Usa la clave publishable (pública) y las políticas RLS de la base de datos.
 * La clave secreta nunca se expone en el cliente.
 */

export interface SupabaseConfig {
  url: string;
  publishableKey: string;
  isConfigured: boolean;
}

export function getSupabaseConfig(): SupabaseConfig {
  const url = import.meta.env.PUBLIC_SUPABASE_URL ?? '';
  const publishableKey = import.meta.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '';

  return {
    url: url.replace(/\/$/, ''),
    publishableKey,
    isConfigured: Boolean(url && publishableKey),
  };
}
