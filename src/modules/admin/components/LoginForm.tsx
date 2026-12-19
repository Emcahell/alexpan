import React, { useEffect, useState } from 'react';
import { ADMIN_EMAIL, getAdminSession, signInAdmin } from '../services/auth';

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
    <div className="mx-auto w-full max-w-md rounded-3xl border border-[#d8d4ce] bg-white p-8 shadow-sm">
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
            placeholder={ADMIN_EMAIL}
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
  );
};
