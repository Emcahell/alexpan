import React, { useMemo, useState } from 'react';
import type { Order } from '../../../types/order';
import { useAdminOrders } from '../hooks/useAdminOrders';
import {
  DATE_RANGE_OPTIONS,
  filterByDateRange,
  formatCurrency,
  formatDateTime,
  orderDetailUrl,
  summarizeItems,
  type DateRangeFilter,
} from '../utils/orderStatus';
import { AdminShell } from './AdminShell';
import { ConfirmDialog } from './ConfirmDialog';
import { CheckIcon, RefreshIcon, TrashIcon } from './icons';

function goToDetail(orderId: string) {
  window.location.assign(orderDetailUrl(orderId));
}

export const DashboardView: React.FC = () => {
  const { orders, loading, error, busyIds, refresh, changeStatus, removeOrder } = useAdminOrders();
  const [range, setRange] = useState<DateRangeFilter>('all');
  const [confirmOrder, setConfirmOrder] = useState<Order | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => filterByDateRange(orders, range), [orders, range]);

  const stats = useMemo(() => {
    const nuevos = filtered.filter((order) => order.status === 'pendiente');
    const enProceso = filtered.filter(
      (order) => order.status === 'aceptado' || order.status === 'en_proceso',
    );
    const hechos = filtered.filter(
      (order) => order.status === 'hecho' || order.status === 'entregado',
    );
    const sum = (list: Order[]) => list.reduce((total, order) => total + order.total, 0);
    return {
      nuevos: { count: nuevos.length, total: sum(nuevos) },
      enProceso: { count: enProceso.length, total: sum(enProceso) },
      hechos: { count: hechos.length, total: sum(hechos) },
    };
  }, [filtered]);

  const pendingOrders = useMemo(
    () => filtered.filter((order) => order.status === 'pendiente'),
    [filtered],
  );

  const handleAccept = async (order: Order) => {
    await changeStatus(order.id, 'aceptado');
  };

  const handleConfirmDelete = async () => {
    if (!confirmOrder) return;
    setDeleting(true);
    const ok = await removeOrder(confirmOrder.id);
    setDeleting(false);
    if (ok) setConfirmOrder(null);
  };

  return (
    <AdminShell
      active="dashboard"
      title="Dashboard"
      subtitle="Resumen de pedidos y pedidos nuevos por aceptar."
    >
      {/* Filtro de fecha */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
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

      {/* Cards de resumen */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Pedidos nuevos"
          count={stats.nuevos.count}
          total={stats.nuevos.total}
          soft="bg-[#8f1d22]/10 text-[#8f1d22]"
        />
        <StatCard
          label="En proceso"
          count={stats.enProceso.count}
          total={stats.enProceso.total}
          soft="bg-[#d4a359]/20 text-[#6e1317]"
        />
        <StatCard
          label="Hechos"
          count={stats.hechos.count}
          total={stats.hechos.total}
          soft="bg-[#1b3b2b]/10 text-[#1b3b2b]"
        />
      </div>

      {/* Lista de pedidos nuevos */}
      <section className="mt-8">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h3 className="font-serif text-2xl font-semibold text-[#1d1b18]">Pedidos nuevos</h3>
            <p className="mt-0.5 text-sm text-[#5c5852]">
              Acéptalos para pasarlos a la columna de aceptados o elimínalos si no se concretan.
            </p>
          </div>
          <span className="rounded-full border border-[#d8d4ce] bg-white px-3 py-1 text-xs font-semibold text-[#5c5852] tabular-nums">
            {pendingOrders.length} {pendingOrders.length === 1 ? 'pedido' : 'pedidos'} ·{' '}
            {formatCurrency(stats.nuevos.total)}
          </span>
        </div>

        <div className="mt-4 flex flex-col gap-3">
          {loading ? (
            <div className="rounded-3xl border border-[#d8d4ce] bg-white p-8 text-center text-sm text-[#5c5852]">
              Cargando pedidos…
            </div>
          ) : pendingOrders.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#d8d4ce] bg-[#f7f6f4] p-8 text-center">
              <p className="font-serif text-xl font-semibold text-[#1d1b18]">Sin pedidos nuevos</p>
              <p className="mt-1 text-sm text-[#5c5852]">
                No hay pedidos en espera para el período seleccionado.
              </p>
            </div>
          ) : (
            pendingOrders.map((order) => {
              const busy = busyIds.has(order.id);
              return (
                <article
                  key={order.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => goToDetail(order.id)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      goToDetail(order.id);
                    }
                  }}
                  className="flex cursor-pointer flex-col gap-4 rounded-3xl border border-[#d8d4ce]/80 bg-white p-4 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1b3b2b] sm:flex-row sm:items-center sm:justify-between sm:p-5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="truncate font-semibold text-[#1d1b18]">{order.customerName}</h4>
                      <span className="text-xs text-[#5c5852]">{order.customerPhone}</span>
                    </div>
                    <p className="mt-1 truncate text-sm text-[#5c5852]" title={summarizeItems(order.items)}>
                      {summarizeItems(order.items)}
                    </p>
                    <p className="mt-1.5 text-xs text-[#5c5852]/80">{formatDateTime(order.createdAt)}</p>
                  </div>

                  <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                    <span className="font-serif text-2xl font-semibold text-[#1b3b2b] tabular-nums">
                      {formatCurrency(order.total)}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={busy}
                        aria-label={`Aceptar pedido de ${order.customerName}`}
                        title="Aceptar pedido"
                        onClick={(event) => {
                          event.stopPropagation();
                          void handleAccept(order);
                        }}
                        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#1b3b2b] text-[#ebebeb] transition-colors hover:bg-[#12291d] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <CheckIcon className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        aria-label={`Eliminar pedido de ${order.customerName}`}
                        title="Eliminar pedido"
                        onClick={(event) => {
                          event.stopPropagation();
                          setConfirmOrder(order);
                        }}
                        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#8f1d22]/25 text-[#8f1d22] transition-colors hover:bg-[#8f1d22] hover:text-[#ebebeb] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <TrashIcon className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>

      <ConfirmDialog
        open={confirmOrder !== null}
        title="Eliminar pedido"
        message={
          confirmOrder
            ? `¿Seguro que quieres eliminar el pedido de ${confirmOrder.customerName} por ${formatCurrency(confirmOrder.total)}? Esta acción no se puede deshacer.`
            : ''
        }
        loading={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onClose={() => {
          if (!deleting) setConfirmOrder(null);
        }}
      />
    </AdminShell>
  );
};

interface StatCardProps {
  label: string;
  count: number;
  total: number;
  soft: string;
}

const StatCard: React.FC<StatCardProps> = ({ label, count, total, soft }) => (
  <div className="relative overflow-hidden rounded-3xl border border-[#d8d4ce]/80 bg-white p-5 shadow-xs">
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="text-xs font-bold tracking-wider text-[#5c5852] uppercase">{label}</p>
        <p className="mt-2 font-serif text-5xl leading-none font-semibold text-[#1d1b18] tabular-nums">
          {count}
        </p>
      </div>
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${soft}`}>
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path
            d="M3 4h2l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.4a1.5 1.5 0 0 0 1.5-1.2L20.5 8H6.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="10" cy="20" r="1.3" fill="currentColor" stroke="none" />
          <circle cx="17" cy="20" r="1.3" fill="currentColor" stroke="none" />
        </svg>
      </span>
    </div>
    <p className="mt-3 text-sm font-semibold text-[#5c5852] tabular-nums">
      Total {formatCurrency(total)}
    </p>
  </div>
);
