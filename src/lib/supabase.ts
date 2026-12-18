/**
 * Configuración preparada para Supabase.
 *
 * Cuando actives el panel de administración y la base de datos:
 * 1. Crea un archivo `.env` en la raíz con:
 *    PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
 *    PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
 * 2. Crea la tabla `orders` en Supabase (ver esquema sugerido abajo).
 * 3. Opcionalmente instala `@supabase/supabase-js` para sesiones avanzadas en el panel admin.
 *
 * Esquema SQL sugerido para `orders`:
 * - id (uuid, default gen_random_uuid(), primary key)
 * - product_id (text)
 * - product_name (text)
 * - tier_label (text)
 * - unit_price (numeric)
 * - quantity (integer)
 * - total_estimated (numeric)
 * - customer_name (text, nullable)
 * - customer_phone (text, nullable)
 * - delivery_zone (text)
 * - notes (text, nullable)
 * - whatsapp_target_number (text)
 * - status (text, default 'pendiente')
 * - source (text, default 'landing_whatsapp')
 * - created_at (timestamptz, default now())
 */

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  isConfigured: boolean;
}

export function getSupabaseConfig(): SupabaseConfig {
  const url = import.meta.env.PUBLIC_SUPABASE_URL ?? '';
  const anonKey = import.meta.env.PUBLIC_SUPABASE_ANON_KEY ?? '';

  return {
    url: url.replace(/\/$/, ''),
    anonKey,
    isConfigured: Boolean(url && anonKey),
  };
}
