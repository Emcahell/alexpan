import { getSupabaseConfig } from '../lib/supabase';
import type { CreateOrderInput } from '../types/order';

export interface CreateOrderResult {
  persisted: boolean;
  orderId: string | null;
}

/**
 * Registra el pedido en Supabase (tabla orders + order_items) mediante la función
 * RPC `create_order`. Si falla, el flujo de WhatsApp del cliente no se bloquea.
 */
export async function createOrder(input: CreateOrderInput): Promise<CreateOrderResult> {
  const supabase = getSupabaseConfig();

  if (!supabase.isConfigured) {
    if (typeof window !== 'undefined') {
      console.info('[Alex Pan] Supabase no está configurado; el pedido no se guardó.');
    }
    return { persisted: false, orderId: null };
  }

  try {
    const response = await fetch(`${supabase.url}/rest/v1/rpc/create_order`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: supabase.publishableKey,
        Authorization: `Bearer ${supabase.publishableKey}`,
      },
      body: JSON.stringify({
        p_customer_name: input.customerName,
        p_customer_phone: input.customerPhone,
        p_items: input.items.map((item) => ({
          productId: item.productId,
          productName: item.productName,
          tierLabel: item.tierLabel ?? null,
          unitPrice: item.unitPrice,
          quantity: item.quantity,
        })),
        p_delivery_zone: input.deliveryZone ?? 'San Felipe (entrega local)',
        p_notes: input.notes ?? null,
        p_whatsapp_target_number: input.whatsappTargetNumber ?? null,
      }),
      keepalive: true,
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      console.warn('[Alex Pan] No se pudo registrar el pedido en Supabase:', response.status, detail);
      return { persisted: false, orderId: null };
    }

    const data: unknown = await response.json().catch(() => null);
    return {
      persisted: true,
      orderId: typeof data === 'string' ? data : null,
    };
  } catch (error) {
    console.warn('[Alex Pan] No se pudo registrar el pedido en Supabase:', error);
    return { persisted: false, orderId: null };
  }
}
