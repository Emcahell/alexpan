import React, { useMemo, useState } from 'react';
import type { Order, OrderStatus } from '../../../types/order';
import { useAdminOrders } from '../hooks/useAdminOrders';
import {
  NEXT_STATUS,
  ORDER_STATUSES,
  STATUS_META,
  formatCurrency,
  formatDateTime,
  orderDetailUrl,
  summarizeItems,
} from '../utils/orderStatus';
import { AdminShell } from './AdminShell';
import { ConfirmDialog } from './ConfirmDialog';
import { EyeIcon, PlusIcon, RefreshIcon, TrashIcon } from './icons';
import { OrderStatusBadge } from './OrderStatusBadge';

export const KanbanView: React.FC = () => {
  const { orders, loading, error, busyIds, refresh, changeStatus, removeOrder } = useAdminOrders();
  const [confirmOrder, setConfirmOrder] = useState<Order | null>(null);
  const [deleting, setDeleting] = useState(false);

  const columns = useMemo(() => {
    const grouped: Record<OrderStatus, Order[]> = {
      pendiente: [],
      aceptado: [],
      en_proceso: [],
      hecho: [],
      entregado: [],
    };
    for (const order of orders) grouped[order.status].push(order);
    return grouped;
  }, [orders]);

  const handleConfirmDelete = async () => {
    if (!confirmOrder) return;
    setDeleting(true);
    const ok = await removeOrder(confirmOrder.id);
    setDeleting(false);
    if (ok) setConfirmOrder(null);
  };

  return (
    <AdminShell
      active="pedidos"
      title="Pedidos"
      subtitle="Mueve cada pedido por sus estados hasta entregarlo."
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#5c5852]">
          <span className="rounded-full border border-[#d8d4ce] bg-white px-3 py-1.5 font-semibold text-[#1d1b18] tabular-nums">
            {orders.length} {orders.length === 1 ? 'pedido' : 'pedidos'} en total
          </span>
          <span>Los cambios se guardan al instante.</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/admin/pedidos/nuevo"
            className="inline-flex items-center gap-2 rounded-full bg-[#1b3b2b] px-4 py-2 text-xs font-bold tracking-wide text-[#ebebeb] uppercase transition-colors hover:bg-[#12291d]"
          >
            <PlusIcon className="h-4 w-4" />
            Crear pedido
          </a>
          <button
            type="button"
            onClick={() => void refresh()}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#d8d4ce] bg-white px-4 py-2 text-xs font-semibold text-[#1d1b18] transition-colors hover:bg-[#f7f6f4]"
          >
            <RefreshIcon className="h-4 w-4" />
            Actualizar
          </button>
        </div>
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
      ) : (
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:gap-8 lg:overflow-x-auto lg:pb-4 xl:grid xl:grid-cols-5 xl:gap-6 xl:overflow-visible">
          {ORDER_STATUSES.map((status) => {
            const meta = STATUS_META[status];
            const list = columns[status];
            return (
              <section
                key={status}
                aria-label={`Columna ${meta.label}`}
                className="flex min-w-0 flex-col rounded-3xl border border-[#d8d4ce]/80 bg-[#f7f6f4] lg:min-w-[250px] lg:flex-1 xl:min-w-0 lg:max-h-[calc(100vh-230px)]"
              >
                <header className="flex items-center justify-between gap-2 border-b border-[#d8d4ce]/70 px-4 py-3.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${meta.columnAccent}`} aria-hidden="true" />
                    <h3 className="truncate text-sm font-bold text-[#1d1b18]">{meta.label}</h3>
                  </div>
                  <span className="flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-white px-2 text-xs font-bold text-[#1d1b18] tabular-nums">
                    {list.length}
                  </span>
                </header>

                <div className="flex flex-1 flex-col gap-5 p-3 lg:p-4 lg:overflow-y-auto">
                  {list.length === 0 ? (
                    <p className="rounded-2xl border border-dashed border-[#d8d4ce] px-3 py-6 text-center text-xs text-[#5c5852]">
                      Sin pedidos
                    </p>
                  ) : (
                    list.map((order) => {
                      const busy = busyIds.has(order.id);
                      const next = NEXT_STATUS[order.status];
                      return (
                        <article
                          key={order.id}
                          onClick={() => window.location.assign(orderDetailUrl(order.id))}
                          className="cursor-pointer rounded-2xl border border-[#d8d4ce]/80 bg-white p-3.5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="min-w-0 truncate text-sm font-bold text-[#1d1b18]" title={order.customerName}>
                              {order.customerName}
                            </h4>
                            <span className="shrink-0 font-serif text-lg leading-none font-semibold text-[#1b3b2b] tabular-nums">
                              {formatCurrency(order.total)}
                            </span>
                          </div>

                          <p className="mt-1.5 truncate text-xs text-[#5c5852]" title={summarizeItems(order.items)}>
                            {summarizeItems(order.items)}
                          </p>
                          <p className="mt-1 text-[11px] text-[#5c5852]/80">{formatDateTime(order.createdAt)}</p>

                          <div className="mt-3 flex items-center gap-2 border-t border-[#ebebeb] pt-3">
                            {next ? (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={(event) => {
                                  event.stopPropagation();
                                  // Abrir la pestaña antes del await para que el navegador no la bloquee.
                                  const whatsappWindow =
                                    next.status === 'hecho' ? window.open('about:blank', '_blank') : null;
                                  void changeStatus(order.id, next.status, whatsappWindow);
                                }}
                                className="min-w-0 flex-1 cursor-pointer truncate rounded-full bg-[#1b3b2b] px-3 py-2 text-[11px] font-bold tracking-wide text-[#ebebeb] uppercase transition-colors hover:bg-[#12291d] disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {busy ? 'Guardando…' : next.actionLabel}
                              </button>
                            ) : (
                              <span className="min-w-0 flex-1">
                                <OrderStatusBadge status={order.status} />
                              </span>
                            )}
                            <button
                              type="button"
                              aria-label={`Ver detalles del pedido de ${order.customerName}`}
                              title="Ver detalles"
                              onClick={(event) => {
                                event.stopPropagation();
                                window.location.assign(orderDetailUrl(order.id));
                              }}
                              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#d8d4ce] text-[#5c5852] transition-colors hover:bg-[#ebebeb] hover:text-[#1d1b18]"
                            >
                              <EyeIcon className="h-4 w-4" />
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
                              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#8f1d22]/25 text-[#8f1d22] transition-colors hover:bg-[#8f1d22] hover:text-[#ebebeb] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <TrashIcon className="h-4 w-4" />
                            </button>
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}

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
