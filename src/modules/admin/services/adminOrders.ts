import { getSupabaseConfig } from '../../../lib/supabase';
import type { OrderRecord, OrderStatus } from '../../../types/order';

/**
 * Stub de gestión de pedidos para el panel administrativo.
 * Pendiente de implementar en la fase del Panel de Administración.
 */
export async function fetchOrders(): Promise<OrderRecord[]> {
  const supabase = getSupabaseConfig();
  if (!supabase.isConfigured) {
    return [];
  }

  // TODO: Consultar tabla `orders` en Supabase ordenada por `created_at desc`.
  return [];
}

export async function updateOrderStatus(
  _orderId: string,
  _status: OrderStatus,
): Promise<boolean> {
  // TODO: Actualizar estado del pedido en Supabase (`pendiente`, `confirmado`, `en_preparacion`, `entregado`, `cancelado`).
  return false;
}
