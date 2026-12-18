import { getSupabaseConfig } from '../../../lib/supabase';
import type { AdminUser } from '../../../types/order';

export interface AuthSessionResult {
  user: AdminUser | null;
  accessToken: string | null;
  error?: string;
}

/**
 * Stub de autenticación de administrador con Supabase Auth.
 * Pendiente de implementar en la fase del Panel de Administración.
 */
export async function signInAdmin(
  _email: string,
  _password: string,
): Promise<AuthSessionResult> {
  const supabase = getSupabaseConfig();
  if (!supabase.isConfigured) {
    return {
      user: null,
      accessToken: null,
      error: 'Supabase aún no está configurado (.env pendiente).',
    };
  }

  // TODO: Conectar con Supabase Auth (`signInWithPassword`) en la fase del panel admin.
  return {
    user: null,
    accessToken: null,
    error: 'Módulo de autenticación pendiente de implementación.',
  };
}

export async function signOutAdmin(): Promise<void> {
  // TODO: Cerrar sesión de Supabase y limpiar cookies/token.
}

export async function getAdminSession(): Promise<AdminUser | null> {
  // TODO: Validar token de sesión contra Supabase Auth.
  return null;
}
