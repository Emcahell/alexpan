import React, { useMemo, useState } from 'react';
import type { OrderStatus } from '../../../types/order';
import { useAdminOrders } from '../hooks/useAdminOrders';
import {
  DATE_RANGE_OPTIONS,
  ORDER_STATUSES,
  STATUS_META,
  filterByDateRange,
  formatCurrency,
  formatDateTime,
  orderDetailUrl,
  summarizeItems,
  type DateRangeFilter,
} from '../utils/orderStatus';
import { AdminShell } from './AdminShell';
import { EyeIcon, RefreshIcon } from './icons';
import { OrderStatusBadge } from './OrderStatusBadge';

export const RegistroView: React.FC = () => {
  const { orders, loading, error, refresh } = useAdminOrders();
  const [range, setRange] = useState<DateRangeFilter>('all');
  const [status, setStatus] = useState<OrderStatus | 'all'>('all');

  const filtered = useMemo(() => {
    const byDate = filterByDateRange(orders, range);
    return status === 'all' ? byDate : byDate.filter((order) => order.status === status);
  }, [orders, range, status]);

  const total = useMemo(
    () => filtered.reduce((sum, order) => sum + order.total, 0),
    [filtered],
  );

  return (
    <AdminShell
      active="registro"
      title="Registro"
      subtitle="Todos los pedidos con filtros por estado y fecha."
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex flex-wrap items-center gap-1 rounded-full border border-[#8f1d22]/40 bg-white p-1 shadow-xs"
          role="tablist"
          aria-label="Filtrar por fecha"
        >
          {DATE_RANGE_OPTIONS.map((option) => {
            const isActive = range === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setRange(option.value)}
                className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200 sm:px-5 sm:text-sm ${
                  isActive
                    ? 'bg-[#8f1d22] text-[#ebebeb] shadow-sm'
                    : 'text-[#5c5852] hover:text-[#1d1b18]'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => void refresh()}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#d8d4ce] bg-white px-4 py-2 text-xs font-semibold text-[#1d1b18] transition-colors hover:bg-[#f7f6f4]"
        >
          <RefreshIcon className="h-4 w-4" />
          Actualizar
        </button>
      </div>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-xs font-semibold text-[#5c5852]">
          Estado
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value as OrderStatus | 'all')}
            className="cursor-pointer rounded-full border border-[#d8d4ce] bg-white px-4 py-2 text-xs font-semibold text-[#1d1b18] focus:border-[#1b3b2b] focus:outline-none"
          >
            <option value="all">Todos los estados</option>
            {ORDER_STATUSES.map((value) => (
              <option key={value} value={value}>
                {STATUS_META[value].label}
              </option>
            ))}
          </select>
        </label>

        <span className="rounded-full border border-[#d8d4ce] bg-white px-3 py-1.5 text-xs font-semibold text-[#5c5852] tabular-nums">
          {filtered.length} {filtered.length === 1 ? 'pedido' : 'pedidos'} · {formatCurrency(total)}
        </span>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#8f1d22]/20 bg-[#8f1d22]/8 px-4 py-3 text-sm text-[#8f1d22]"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void refresh()}
            className="cursor-pointer rounded-full border border-[#8f1d22]/25 px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-[#8f1d22]/10"
          >
            Reintentar
          </button>
        </div>
      )}

      {loading ? (
        <div className="rounded-3xl border border-[#d8d4ce] bg-white p-8 text-center text-sm text-[#5c5852]">
          Cargando pedidos…
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#d8d4ce] bg-[#f7f6f4] p-8 text-center">
          <p className="font-serif text-xl font-semibold text-[#1d1b18]">Sin resultados</p>
          <p className="mt-1 text-sm text-[#5c5852]">
            No hay pedidos que coincidan con los filtros seleccionados.
          </p>
        </div>
      ) : (
        <>
          {/* Tabla escritorio */}
          <div className="hidden overflow-hidden rounded-3xl border border-[#d8d4ce]/80 bg-white shadow-xs md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#ebebeb] bg-[#f7f6f4] text-[11px] font-bold tracking-wider text-[#5c5852] uppercase">
                  <tr>
                    <th className="px-5 py-3.5">Fecha</th>
                    <th className="px-5 py-3.5">Cliente</th>
                    <th className="px-5 py-3.5">Pedido</th>
                    <th className="px-5 py-3.5 text-right">Total</th>
                    <th className="px-5 py-3.5">Estado</th>
                    <th className="px-5 py-3.5 text-right">Detalles</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ebebeb]">
                  {filtered.map((order) => (
                    <tr key={order.id} className="transition-colors hover:bg-[#f7f6f4]">
                      <td className="align-top px-5 py-4 text-xs whitespace-nowrap text-[#5c5852]">
                        {formatDateTime(order.createdAt)}
                      </td>
                      <td className="align-top px-5 py-4">
                        <p className="max-w-[160px] truncate font-semibold text-[#1d1b18]" title={order.customerName}>
                          {order.customerName}
                        </p>
                        <p className="text-xs text-[#5c5852]">{order.customerPhone}</p>
                      </td>
                      <td className="align-top px-5 py-4">
                        <p className="max-w-[220px] truncate text-xs text-[#5c5852]" title={summarizeItems(order.items)}>
                          {summarizeItems(order.items)}
                        </p>
                      </td>
                      <td className="align-top px-5 py-4 text-right font-semibold whitespace-nowrap text-[#1b3b2b] tabular-nums">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="align-top px-5 py-4">
                        <OrderStatusBadge status={order.status} />
                      </td>
                      <td className="align-top px-5 py-4 text-right">
                        <a
                          href={orderDetailUrl(order.id)}
                          aria-label={`Ver detalles del pedido de ${order.customerName}`}
                          title="Ver detalles"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#d8d4ce] text-[#5c5852] transition-colors hover:bg-[#ebebeb] hover:text-[#1d1b18]"
                        >
                          <EyeIcon className="h-4 w-4" />
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Cards móvil */}
          <div className="flex flex-col gap-3 md:hidden">
            {filtered.map((order) => (
              <article
                key={order.id}
                onClick={() => window.location.assign(orderDetailUrl(order.id))}
                className="cursor-pointer rounded-3xl border border-[#d8d4ce]/80 bg-white p-4 shadow-xs transition-shadow hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h4 className="truncate font-semibold text-[#1d1b18]">{order.customerName}</h4>
                    <p className="text-xs text-[#5c5852]">{order.customerPhone}</p>
                  </div>
                  <span className="shrink-0 font-serif text-xl font-semibold text-[#1b3b2b] tabular-nums">
                    {formatCurrency(order.total)}
                  </span>
                </div>
                <p className="mt-2 truncate text-xs text-[#5c5852]" title={summarizeItems(order.items)}>
                  {summarizeItems(order.items)}
                </p>
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#ebebeb] pt-3">
                  <span className="text-[11px] text-[#5c5852]/80">{formatDateTime(order.createdAt)}</span>
                  <OrderStatusBadge status={order.status} />
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </AdminShell>
  );
};
