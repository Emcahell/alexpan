import React from 'react';

/**
 * Placeholder estructural del Panel de Pedidos.
 * Aquí el administrador visualizará y gestionará los pedidos entrantes desde la landing.
 */
export const OrdersPanelShell: React.FC = () => {
  return (
    <section className="mx-auto max-w-5xl rounded-3xl border border-[#d8d4ce] bg-white p-8 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#ebebeb] pb-5">
        <div>
          <p className="text-xs font-bold tracking-widest text-[#8f1d22] uppercase">Alex Pan · Gestión</p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-[#1d1b18]">Panel de Pedidos</h1>
        </div>
        <a
          href="/admin/login"
          className="rounded-full border border-[#d8d4ce] px-4 py-2 text-xs font-semibold text-[#1d1b18] transition-colors hover:bg-[#ebebeb]"
        >
          Ir a Login
        </a>
      </div>

      <div className="mt-6 rounded-2xl border border-dashed border-[#d8d4ce] bg-[#f7f6f4] p-6 text-sm text-[#5c5852]">
        Estructura lista para la tabla de pedidos en tiempo real con Supabase (estados: pendiente, confirmado, en
        preparación, entregado, cancelado).
      </div>
    </section>
  );
};
