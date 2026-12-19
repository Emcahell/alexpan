import React, { useEffect, useState } from 'react';
import type { Order } from '../../../types/order';
import { AdminSessionError } from '../services/auth';
import { fetchOrderById } from '../services/adminOrders';
import { formatCurrency, formatDateTime } from '../utils/orderStatus';
import { AdminShell } from './AdminShell';
import { ArrowLeftIcon } from './icons';
import { OrderStatusBadge } from './OrderStatusBadge';

export const OrderDetailView: React.FC = () => {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    (async () => {
      const id = new URLSearchParams(window.location.search).get('id');
      if (!id) {
        if (mounted) {
          setError('Pedido no encontrado.');
          setLoading(false);
        }
        return;
      }

      try {
        const result = await fetchOrderById(id);
        if (!mounted) return;
        if (!result) setError('Pedido no encontrado.');
        else setOrder(result);
      } catch (err) {
        if (!mounted) return;
        if (err instanceof AdminSessionError) {
          window.location.replace('/admin/login');
          return;
        }
        setError(err instanceof Error ? err.message : 'No se pudo cargar el pedido.');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <AdminShell
      active="dashboard"
      title="Detalle del pedido"
      subtitle="Información completa del cliente y de los productos."
    >
      <a
        href="/admin"
        className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#d8d4ce] bg-white px-4 py-2 text-xs font-semibold text-[#1d1b18] transition-colors hover:bg-[#f7f6f4]"
      >
        <ArrowLeftIcon className="h-4 w-4" />
        Volver al dashboard
      </a>

      {loading ? (
        <div className="rounded-3xl border border-[#d8d4ce] bg-white p-8 text-center text-sm text-[#5c5852]">
          Cargando pedido…
        </div>
      ) : error || !order ? (
        <div className="rounded-3xl border border-dashed border-[#d8d4ce] bg-[#f7f6f4] p-8 text-center">
          <p className="font-serif text-xl font-semibold text-[#1d1b18]">{error || 'Pedido no encontrado.'}</p>
          <p className="mt-1 text-sm text-[#5c5852]">Revisa el enlace o vuelve al dashboard.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Cliente */}
          <section className="rounded-3xl border border-[#d8d4ce]/80 bg-white p-5 shadow-xs lg:col-span-1">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold tracking-widest text-[#8f1d22] uppercase">Pedido</p>
                <h3 className="mt-1 font-mono text-sm font-semibold text-[#1d1b18]">
                  #{order.id.slice(0, 8).toUpperCase()}
                </h3>
              </div>
              <OrderStatusBadge status={order.status} />
            </div>

            <p className="mt-2 text-xs text-[#5c5852]">{formatDateTime(order.createdAt)}</p>

            <div className="mt-5 border-t border-[#ebebeb] pt-4">
              <h4 className="font-serif text-xl font-semibold text-[#1d1b18]">Cliente</h4>
              <dl className="mt-3 flex flex-col gap-3 text-sm">
                <div>
                  <dt className="text-[11px] font-bold tracking-wider text-[#5c5852] uppercase">Nombre</dt>
                  <dd className="mt-0.5 font-semibold break-words text-[#1d1b18]">{order.customerName}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-bold tracking-wider text-[#5c5852] uppercase">Teléfono</dt>
                  <dd className="mt-0.5 font-semibold text-[#1d1b18]">
                    <a href={`tel:${order.customerPhone}`} className="hover:text-[#8f1d22] hover:underline">
                      {order.customerPhone}
                    </a>
                  </dd>
                </div>
                {order.deliveryZone && (
                  <div>
                    <dt className="text-[11px] font-bold tracking-wider text-[#5c5852] uppercase">Zona de entrega</dt>
                    <dd className="mt-0.5 text-[#1d1b18]">{order.deliveryZone}</dd>
                  </div>
                )}
                {order.notes && (
                  <div>
                    <dt className="text-[11px] font-bold tracking-wider text-[#5c5852] uppercase">Notas</dt>
                    <dd className="mt-0.5 break-words text-[#1d1b18]">{order.notes}</dd>
                  </div>
                )}
              </dl>
            </div>
          </section>

          {/* Productos */}
          <section className="rounded-3xl border border-[#d8d4ce]/80 bg-white p-5 shadow-xs lg:col-span-2">
            <h4 className="font-serif text-xl font-semibold text-[#1d1b18]">Productos</h4>

            {/* Tabla escritorio */}
            <div className="mt-4 hidden overflow-hidden rounded-2xl border border-[#ebebeb] sm:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#ebebeb] bg-[#f7f6f4] text-[11px] font-bold tracking-wider text-[#5c5852] uppercase">
                  <tr>
                    <th className="px-4 py-3">Producto</th>
                    <th className="px-4 py-3 text-center">Cantidad</th>
                    <th className="px-4 py-3 text-right">Precio unitario</th>
                    <th className="px-4 py-3 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ebebeb]">
                  {order.items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[#1d1b18]">{item.productName}</p>
                        {item.tierLabel && <p className="text-xs text-[#5c5852]">{item.tierLabel}</p>}
                      </td>
                      <td className="px-4 py-3.5 text-center font-semibold text-[#1d1b18] tabular-nums">
                        {item.quantity}
                      </td>
                      <td className="px-4 py-3.5 text-right text-[#5c5852] tabular-nums">
                        {formatCurrency(item.unitPrice)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-semibold text-[#1d1b18] tabular-nums">
                        {formatCurrency(item.lineTotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Lista móvil */}
            <ul className="mt-4 flex flex-col gap-3 sm:hidden">
              {order.items.map((item) => (
                <li key={item.id} className="rounded-2xl border border-[#ebebeb] bg-[#f7f6f4] p-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-[#1d1b18]">{item.productName}</p>
                      {item.tierLabel && <p className="text-xs text-[#5c5852]">{item.tierLabel}</p>}
                    </div>
                    <span className="shrink-0 font-semibold text-[#1d1b18] tabular-nums">
                      {formatCurrency(item.lineTotal)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#5c5852] tabular-nums">
                    {item.quantity} × {formatCurrency(item.unitPrice)}
                  </p>
                </li>
              ))}
            </ul>

            <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#ebebeb] pt-4">
              <span className="text-sm font-semibold text-[#5c5852]">Total del pedido</span>
              <span className="font-serif text-3xl font-semibold text-[#1b3b2b] tabular-nums">
                {formatCurrency(order.total)}
              </span>
            </div>
          </section>
        </div>
      )}
    </AdminShell>
  );
};
