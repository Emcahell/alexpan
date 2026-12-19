import React, { useEffect, useState } from 'react';
import type { AdminUser } from '../../../types/order';
import { getAdminSession, signOutAdmin } from '../services/auth';
import {
  CloseIcon,
  DashboardIcon,
  HistoryIcon,
  LogoutIcon,
  MenuIcon,
  OrdersIcon,
} from './icons';

export type AdminSection = 'dashboard' | 'pedidos' | 'registro';

interface AdminShellProps {
  active: AdminSection;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: AdminSection; label: string; href: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', href: '/admin', icon: DashboardIcon },
  { id: 'pedidos', label: 'Pedidos', href: '/admin/pedidos', icon: OrdersIcon },
  { id: 'registro', label: 'Registro', href: '/admin/registro', icon: HistoryIcon },
];

export const AdminShell: React.FC<AdminShellProps> = ({ active, title, subtitle, children }) => {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const session = await getAdminSession();
        if (!mounted) return;
        if (!session) {
          window.location.replace('/admin/login');
          return;
        }
        setUser(session);
      } catch {
        if (mounted) window.location.replace('/admin/login');
      } finally {
        if (mounted) setChecking(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOutAdmin();
    } finally {
      window.location.replace('/admin/login');
    }
  };

  if (checking || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#ebebeb]">
        <div className="flex flex-col items-center gap-3 text-[#5c5852]">
          <span className="h-8 w-8 animate-spin rounded-full border-2 border-[#d8d4ce] border-t-[#1b3b2b]" />
          <p className="text-sm">Verificando sesión…</p>
        </div>
      </div>
    );
  }

  const navContent = (
    <>
      <div className="border-b border-[#ebebeb]/15 px-6 py-7">
        <p className="text-[11px] font-bold tracking-[0.22em] text-[#d4a359] uppercase">Alex Pan</p>
        <h1 className="mt-1 font-serif text-3xl leading-none font-semibold text-[#ebebeb]">Panel Admin</h1>
        <p className="mt-2 truncate text-xs text-[#ebebeb]/65">{user.email}</p>
      </div>

      <nav className="flex-1 px-3 py-5" aria-label="Navegación del panel">
        <ul className="flex flex-col gap-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === active;
            return (
              <li key={item.id}>
                <a
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-3 rounded-full px-4 py-3 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#ebebeb] text-[#1b3b2b] shadow-sm'
                      : 'text-[#ebebeb]/85 hover:bg-[#2b543f] hover:text-[#ebebeb]'
                  }`}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-[#ebebeb]/15 px-4 py-5">
        <a
          href="/"
          className="flex items-center justify-center gap-2 rounded-full border border-[#ebebeb]/25 px-4 py-2.5 text-xs font-semibold text-[#ebebeb]/85 transition-colors hover:bg-[#2b543f] hover:text-[#ebebeb]"
        >
          Ver tienda
        </a>
        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#8f1d22] px-4 py-2.5 text-xs font-bold tracking-wide text-[#ebebeb] uppercase transition-colors hover:bg-[#6e1317] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <LogoutIcon className="h-4 w-4" />
          {signingOut ? 'Cerrando…' : 'Cerrar sesión'}
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#ebebeb] text-[#1d1b18]">
      {/* Sidebar escritorio */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-[#1b3b2b] text-[#ebebeb] lg:flex">
        {navContent}
      </aside>

      {/* Barra superior móvil */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#d8d4ce] bg-[#ebebeb]/95 px-4 py-3 backdrop-blur lg:hidden">
        <div>
          <p className="text-[10px] font-bold tracking-[0.2em] text-[#8f1d22] uppercase">Alex Pan · Admin</p>
          <p className="font-serif text-xl leading-tight font-semibold">{title}</p>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          aria-label="Abrir menú"
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#d8d4ce] bg-white text-[#1b3b2b] transition-colors hover:bg-[#f7f6f4]"
        >
          <MenuIcon className="h-5 w-5" />
        </button>
      </header>

      {/* Drawer móvil */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-[#1d1b18]/50"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-[#1b3b2b] text-[#ebebeb] shadow-2xl">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Cerrar menú"
              className="absolute top-4 right-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#ebebeb]/80 transition-colors hover:bg-[#2b543f] hover:text-[#ebebeb]"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
            {navContent}
          </aside>
        </div>
      )}

      {/* Contenido */}
      <div className="lg:pl-64">
        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
          <div className="mb-6 hidden lg:block">
            <p className="text-[11px] font-bold tracking-[0.22em] text-[#8f1d22] uppercase">Alex Pan · Gestión</p>
            <h2 className="mt-1 font-serif text-4xl leading-tight font-semibold text-[#1d1b18]">{title}</h2>
            <p className="mt-1.5 text-sm text-[#5c5852]">{subtitle}</p>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
};
