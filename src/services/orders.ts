import { getSupabaseConfig } from '../lib/supabase';
import { buildWhatsAppOrderUrl } from '../lib/whatsapp';
import type { CreateOrderInput } from '../types/order';

export interface OrderSubmissionResult {
  whatsappUrl: string;
  persistedToSupabase: boolean;
  mode: 'supabase' | 'stub';
}

/**
 * Registra la intención de pedido para que aparezca en el futuro Panel Admin (Supabase)
 * y genera el enlace de WhatsApp sin bloquear nunca la redirección del cliente.
 */
export async function submitOrderAndGetWhatsAppUrl(
  input: CreateOrderInput,
): Promise<OrderSubmissionResult> {
  const whatsappUrl = buildWhatsAppOrderUrl({
    productName: input.productName,
    tierLabel: input.tierLabel,
    quantity: input.quantity,
    unitPrice: input.unitPrice,
    customerName: input.customerName,
    notes: input.notes,
    targetPhoneE164: input.whatsappTargetNumber,
  });

  const supabase = getSupabaseConfig();

  if (!supabase.isConfigured) {
    // Modo stub mientras se conectan las credenciales de Supabase en .env
    if (typeof window !== 'undefined') {
      console.info('[Alex Pan · Order Stub]', {
        ...input,
        status: 'pendiente',
        source: 'landing_whatsapp',
      });
    }
    return {
      whatsappUrl,
      persistedToSupabase: false,
      mode: 'stub',
    };
  }

  try {
    const response = await fetch(`${supabase.url}/rest/v1/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: supabase.anonKey,
        Authorization: `Bearer ${supabase.anonKey}`,
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        product_id: input.productId,
        product_name: input.productName,
        tier_label: input.tierLabel,
        unit_price: input.unitPrice,
        quantity: input.quantity,
        total_estimated: input.totalEstimated,
        customer_name: input.customerName ?? null,
        customer_phone: input.customerPhone ?? null,
        delivery_zone: input.deliveryZone,
        notes: input.notes ?? null,
        whatsapp_target_number: input.whatsappTargetNumber,
        status: 'pendiente',
        source: 'landing_whatsapp',
      }),
      keepalive: true,
    });

    return {
      whatsappUrl,
      persistedToSupabase: response.ok,
      mode: 'supabase',
    };
  } catch (error) {
    console.warn('[Alex Pan] No se pudo registrar en Supabase, continuando a WhatsApp:', error);
    return {
      whatsappUrl,
      persistedToSupabase: false,
      mode: 'supabase',
    };
  }
}
