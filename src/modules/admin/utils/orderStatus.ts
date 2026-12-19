import type { Order, OrderItem, OrderStatus } from '../../../types/order';

export const ORDER_STATUSES: OrderStatus[] = [
  'pendiente',
  'aceptado',
  'en_proceso',
  'hecho',
  'entregado',
];

export const STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string; columnAccent: string }
> = {
  pendiente: {
    label: 'En espera',
    badgeClass: 'border-[#8f1d22]/25 bg-[#8f1d22]/10 text-[#8f1d22]',
    columnAccent: 'bg-[#8f1d22]',
  },
  aceptado: {
    label: 'Aceptado',
    badgeClass: 'border-[#d4a359]/50 bg-[#d4a359]/20 text-[#6e1317]',
    columnAccent: 'bg-[#d4a359]',
  },
  en_proceso: {
    label: 'En proceso',
    badgeClass: 'border-[#1b3b2b]/20 bg-[#1b3b2b]/10 text-[#1b3b2b]',
    columnAccent: 'bg-[#2b543f]',
  },
  hecho: {
    label: 'Hecho',
    badgeClass: 'border-[#1b3b2b] bg-[#1b3b2b] text-[#ebebeb]',
    columnAccent: 'bg-[#1b3b2b]',
  },
  entregado: {
    label: 'Entregado',
    badgeClass: 'border-[#1d1b18] bg-[#1d1b18] text-[#ebebeb]',
    columnAccent: 'bg-[#1d1b18]',
  },
};

export const NEXT_STATUS: Partial<Record<OrderStatus, { status: OrderStatus; actionLabel: string }>> = {
  pendiente: { status: 'aceptado', actionLabel: 'Aceptar' },
  aceptado: { status: 'en_proceso', actionLabel: 'En proceso' },
  en_proceso: { status: 'hecho', actionLabel: 'Marcar hecho' },
  hecho: { status: 'entregado', actionLabel: 'Marcar entregado' },
};

export type DateRangeFilter = 'day' | 'week' | 'month' | 'all';

export const DATE_RANGE_OPTIONS: { value: DateRangeFilter; label: string }[] = [
  { value: 'day', label: 'Día' },
  { value: 'week', label: 'Semana' },
  { value: 'month', label: 'Mes' },
  { value: 'all', label: 'Todo' },
];

/**
 * Día = hoy, Semana = últimos 7 días (incluye hoy), Mes = últimos 30 días (incluye hoy), Todo = sin filtro.
 */
export function getRangeStart(range: DateRangeFilter, now = new Date()): Date | null {
  if (range === 'all') return null;

  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (range === 'day') return start;
  if (range === 'week') start.setDate(start.getDate() - 6);
  if (range === 'month') start.setDate(start.getDate() - 29);
  return start;
}

export function filterByDateRange(orders: Order[], range: DateRangeFilter, now = new Date()): Order[] {
  const start = getRangeStart(range, now);
  if (!start) return orders;
  return orders.filter((order) => new Date(order.createdAt).getTime() >= start.getTime());
}

export function summarizeItems(items: OrderItem[]): string {
  return items
    .map((item) => `${item.quantity}× ${item.productName}${item.tierLabel ? ` (${item.tierLabel})` : ''}`)
    .join(', ');
}

export function formatCurrency(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('es-VE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('es-VE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit' });
}

export function orderDetailUrl(orderId: string): string {
  return `/admin/pedidos/detalle?id=${encodeURIComponent(orderId)}`;
}
