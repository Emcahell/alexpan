import React, { useEffect, useState } from 'react';
import { getAdminSession, signInAdmin } from '../services/auth';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const isAppInstalled = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

const PwaInstallBanner: React.FC = () => {
  const [installed, setInstalled] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showIosInstructions, setShowIosInstructions] = useState(false);
  const [installDismissed, setInstallDismissed] = useState(false);

  useEffect(() => {
    setInstalled(isAppInstalled());
    setIsIos(
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1),
    );

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };
    const handleAppInstalled = () => {
      setInstalled(true);
      setInstallPrompt(null);
    };
    const handleDisplayModeChange = () => setInstalled(isAppInstalled());

    const displayMode = window.matchMedia('(display-mode: standalone)');
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    displayMode.addEventListener('change', handleDisplayModeChange);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      displayMode.removeEventListener('change', handleDisplayModeChange);
    };
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    setInstallPrompt(null);
    if (choice.outcome === 'accepted') setInstalled(true);
    else setInstallDismissed(true);
  };

  return (
    <aside
      aria-live="polite"
      className="mb-4 rounded-2xl border border-[#1b3b2b]/15 bg-[#1b3b2b]/5 p-4 text-left"
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1b3b2b] text-lg text-white"
        >
          ↓
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-[#1b3b2b]">
            {installed ? 'Panel instalado' : 'Instala el panel en tu teléfono'}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#5c5852]">
            {installed
              ? 'La aplicación del panel está instalada en este dispositivo.'
              : 'Añade un acceso directo para abrir el panel como una aplicación.'}
          </p>

          {!installed && installPrompt && (
            <button
              type="button"
              onClick={() => void handleInstall()}
              className="mt-3 inline-flex min-h-10 items-center justify-center rounded-full bg-[#1b3b2b] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#12291d]"
            >
              Instalar aplicación
            </button>
          )}

          {!installed && isIos && (
            <div className="mt-3">
              <button
                type="button"
                onClick={() => setShowIosInstructions((visible) => !visible)}
                aria-expanded={showIosInstructions}
                className="text-xs font-bold text-[#8f1d22] underline underline-offset-2"
              >
                {showIosInstructions ? 'Ocultar instrucciones' : 'Cómo instalar en iPhone/iPad'}
              </button>
              {showIosInstructions && (
                <p className="mt-2 text-xs leading-relaxed text-[#5c5852]">
                  En Safari, toca <strong>Compartir</strong> y luego <strong>Añadir a pantalla de inicio</strong>.
                </p>
              )}
            </div>
          )}

          {!installed && !installPrompt && !isIos && (
            <p className="mt-2 text-[11px] leading-relaxed text-[#5c5852]/80">
              {installDismissed
                ? 'Puedes instalarla luego desde el menú del navegador: “Instalar aplicación” o “Añadir a pantalla de inicio”.'
                : 'Si no aparece el botón de instalación, abre el menú del navegador y elige “Instalar aplicación” o “Añadir a pantalla de inicio”.'}
            </p>
          )}
        </div>
      </div>
    </aside>
  );
};

export const LoginForm: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    (async () => {
      const session = await getAdminSession();
      if (!mounted) return;
      if (session) {
        window.location.replace('/admin');
        return;
      }
      setChecking(false);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (loading) return;

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('Escribe tu correo y contraseña.');
      return;
    }

    setError('');
    setLoading(true);
    const result = await signInAdmin(trimmedEmail, password);
    if (result.user) {
      window.location.assign('/admin');
      return;
    }
    setError(result.error ?? 'No se pudo iniciar sesión.');
    setLoading(false);
  };

  if (checking) {
    return (
      <div className="flex flex-col items-center gap-3 text-[#5c5852]">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-[#d8d4ce] border-t-[#1b3b2b]" />
        <p className="text-sm">Verificando sesión…</p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-md">
      <PwaInstallBanner />
      <div className="rounded-3xl border border-[#d8d4ce] bg-white p-8 shadow-sm">
        <p className="text-xs font-bold tracking-widest text-[#8f1d22] uppercase">Alex Pan · Admin</p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#1d1b18]">Iniciar Sesión</h1>
        <p className="mt-2 text-sm leading-relaxed text-[#5c5852]">
          Entra con tu cuenta de administrador para gestionar los pedidos.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4" noValidate>
          <label className="flex flex-col gap-1.5 text-xs font-semibold text-[#5c5852]">
            Correo
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="correo@gmail.com"
              autoComplete="username"
              inputMode="email"
              className="rounded-xl border border-[#d8d4ce] bg-[#f7f6f4] px-3.5 py-2.5 text-sm font-normal text-[#1d1b18] placeholder:text-[#5c5852]/50 focus:border-[#1b3b2b] focus:bg-white focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-xs font-semibold text-[#5c5852]">
            Contraseña
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Tu contraseña"
                autoComplete="current-password"
                className="w-full rounded-xl border border-[#d8d4ce] bg-[#f7f6f4] px-3.5 py-2.5 pr-20 text-sm font-normal text-[#1d1b18] placeholder:text-[#5c5852]/50 focus:border-[#1b3b2b] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-2 my-auto h-8 cursor-pointer rounded-full px-3 text-[11px] font-semibold text-[#5c5852] transition-colors hover:bg-[#ebebeb] hover:text-[#1d1b18]"
              >
                {showPassword ? 'Ocultar' : 'Ver'}
              </button>
            </div>
          </label>

          {error && (
            <p role="alert" className="rounded-xl border border-[#8f1d22]/20 bg-[#8f1d22]/8 px-3.5 py-2.5 text-xs font-medium text-[#8f1d22]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-1 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1b3b2b] px-5 py-3 text-xs font-bold tracking-wide text-[#ebebeb] uppercase shadow-sm transition-all duration-300 hover:bg-[#12291d] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Ingresando…' : 'Ingresar al panel'}
          </button>
        </form>

        <a
          href="/"
          className="mt-4 inline-flex w-full items-center justify-center rounded-full px-5 py-2.5 text-xs font-semibold text-[#5c5852] transition-colors hover:bg-[#ebebeb] hover:text-[#1d1b18]"
        >
          Volver a la tienda
        </a>
      </div>
    </div>
  );
};
