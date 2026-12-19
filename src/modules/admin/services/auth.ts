import { getSupabaseConfig } from '../../../lib/supabase';
import type { AdminUser } from '../../../types/order';

export const ADMIN_EMAIL = 'emmanuelltowers@gmail.com';

const SESSION_STORAGE_KEY = 'alexpan:admin-session';
const EXPIRY_SAFETY_MS = 30_000;

interface StoredSession {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  user: AdminUser;
}

interface TokenResponse {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
  user?: { id?: string; email?: string };
  error_description?: string;
  msg?: string;
}

export interface AuthSessionResult {
  user: AdminUser | null;
  error?: string;
}

export class AdminSessionError extends Error {
  constructor() {
    super('Tu sesión expiró. Inicia sesión de nuevo.');
    this.name = 'AdminSessionError';
  }
}

let inFlightRefresh: Promise<StoredSession | null> | null = null;

function readSession(): StoredSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredSession>;
    if (
      typeof parsed.accessToken !== 'string' ||
      typeof parsed.refreshToken !== 'string' ||
      typeof parsed.expiresAt !== 'number' ||
      !parsed.user ||
      typeof parsed.user.email !== 'string'
    ) {
      return null;
    }
    return parsed as StoredSession;
  } catch {
    return null;
  }
}

function writeSession(session: StoredSession): void {
  try {
    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Sin almacenamiento: la sesión solo dura lo que dure la pestaña.
  }
}

export function clearAdminSession(): void {
  try {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Nada que limpiar.
  }
}

function buildSession(data: TokenResponse): StoredSession | null {
  if (!data.access_token || !data.refresh_token || !data.user?.id || !data.user.email) return null;
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresAt: Date.now() + (data.expires_in ?? 3600) * 1000,
    user: { id: data.user.id, email: data.user.email, role: 'admin' },
  };
}

async function refreshCurrentSession(): Promise<StoredSession | null> {
  const current = readSession();
  if (!current) return null;

  const supabase = getSupabaseConfig();
  if (!supabase.isConfigured) return null;

  try {
    const response = await fetch(`${supabase.url}/auth/v1/token?grant_type=refresh_token`, {
      method: 'POST',
      headers: {
        apikey: supabase.publishableKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refresh_token: current.refreshToken }),
    });

    if (!response.ok) {
      clearAdminSession();
      return null;
    }

    const data = (await response.json()) as TokenResponse;
    const next = buildSession(data);
    if (!next) {
      clearAdminSession();
      return null;
    }
    writeSession(next);
    return next;
  } catch {
    return null;
  }
}

async function getValidSession(forceRefresh = false): Promise<StoredSession | null> {
  const session = readSession();
  if (!session) return null;

  const isExpiring = session.expiresAt - EXPIRY_SAFETY_MS <= Date.now();
  if (!forceRefresh && !isExpiring) return session;

  if (!inFlightRefresh) {
    inFlightRefresh = refreshCurrentSession().finally(() => {
      inFlightRefresh = null;
    });
  }
  return inFlightRefresh;
}

export async function getAccessToken(forceRefresh = false): Promise<string | null> {
  const session = await getValidSession(forceRefresh);
  return session?.accessToken ?? null;
}

export async function signInAdmin(email: string, password: string): Promise<AuthSessionResult> {
  const supabase = getSupabaseConfig();
  if (!supabase.isConfigured) {
    return { user: null, error: 'Supabase no está configurado.' };
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail !== ADMIN_EMAIL) {
    return { user: null, error: 'Este correo no tiene acceso al panel.' };
  }

  try {
    const response = await fetch(`${supabase.url}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: {
        apikey: supabase.publishableKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email: normalizedEmail, password }),
    });

    const data = (await response.json().catch(() => null)) as TokenResponse | null;

    if (!response.ok || !data) {
      return {
        user: null,
        error:
          response.status === 400
            ? 'Correo o contraseña incorrectos.'
            : (data?.error_description ?? data?.msg ?? 'No se pudo iniciar sesión.'),
      };
    }

    const session = buildSession(data);
    if (!session) {
      return { user: null, error: 'No se pudo iniciar sesión.' };
    }

    writeSession(session);
    return { user: session.user };
  } catch {
    return { user: null, error: 'No se pudo conectar con el servidor.' };
  }
}

export async function signOutAdmin(): Promise<void> {
  const session = readSession();
  clearAdminSession();

  if (!session) return;

  const supabase = getSupabaseConfig();
  if (!supabase.isConfigured) return;

  try {
    await fetch(`${supabase.url}/auth/v1/logout`, {
      method: 'POST',
      headers: {
        apikey: supabase.publishableKey,
        Authorization: `Bearer ${session.accessToken}`,
      },
    });
  } catch {
    // La sesión local ya se limpió; no se bloquea el cierre.
  }
}

export async function getAdminSession(): Promise<AdminUser | null> {
  const session = await getValidSession();
  return session?.user ?? null;
}
