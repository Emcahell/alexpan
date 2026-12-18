import React from 'react';

/**
 * Placeholder estructural del formulario de Login para el administrador.
 * Se implementará en la siguiente fase junto con Supabase Auth.
 */
export const LoginForm: React.FC = () => {
  return (
    <div className="mx-auto w-full max-w-md rounded-3xl border border-[#d8d4ce] bg-white p-8 shadow-sm">
      <p className="text-xs font-bold tracking-widest text-[#8f1d22] uppercase">Alex Pan · Admin</p>
      <h1 className="mt-2 font-serif text-3xl font-semibold text-[#1d1b18]">Iniciar Sesión</h1>
      <p className="mt-2 text-sm text-[#5c5852]">
        Estructura de autenticación preparada para conectarse con Supabase Auth.
      </p>
      <div className="mt-6 rounded-2xl border border-dashed border-[#d8d4ce] bg-[#f7f6f4] p-4 text-xs text-[#5c5852]">
        Componente placeholder: formulario de acceso y guardia de sesión pendientes para la fase del panel de
        administración.
      </div>
      <a
        href="/"
        className="mt-6 inline-flex w-full items-center justify-center rounded-full bg-[#1b3b2b] px-5 py-3 text-xs font-bold tracking-wide text-[#ebebeb] uppercase transition-colors hover:bg-[#12291d]"
      >
        Volver a la Landing
      </a>
    </div>
  );
};
