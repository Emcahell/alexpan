import { getSupabaseConfig } from '../../../lib/supabase';
import type { CreateOrderInput, Order, OrderItem, OrderStatus } from '../../../types/order';
import { AdminSessionError, getAccessToken } from './auth';

const ORDER_SELECT =
  'id,customer_name,customer_phone,delivery_zone,notes,whatsapp_target_number,total,status,created_at,updated_at,' +
  'items:order_items(id,product_id,product_name,tier_label,unit_price,quantity,line_total,created_at)';

interface RawOrderItem {
  id: string;
  product_id: string | null;
  product_name: string;
  tier_label: string | null;
  unit_price: number | string;
  quantity: number | string;
  line_total: number | string;
  created_at: string;
}

interface RawOrder {
  id: string;
  customer_name: string;
  customer_phone: string;
  delivery_zone: string | null;
  notes: string | null;
  whatsapp_target_number: string | null;
  total: number | string;
  status: OrderStatus;
  created_at: string;
  updated_at: string;
  items: RawOrderItem[] | null;
}

function mapItem(raw: RawOrderItem): OrderItem {
  return {
    id: raw.id,
    productId: raw.product_id,
    productName: raw.product_name,
    tierLabel: raw.tier_label,
    unitPrice: Number(raw.unit_price),
    quantity: Number(raw.quantity),
    lineTotal: Number(raw.line_total),
    createdAt: raw.created_at,
  };
}

function mapOrder(raw: RawOrder): Order {
  return {
    id: raw.id,
    customerName: raw.customer_name,
    customerPhone: raw.customer_phone,
    deliveryZone: raw.delivery_zone,
    notes: raw.notes,
    whatsappTargetNumber: raw.whatsapp_target_number,
    total: Number(raw.total),
    status: raw.status,
    createdAt: raw.created_at,
    updatedAt: raw.updated_at,
    items: (raw.items ?? [])
      .map(mapItem)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
  };
}

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { message?: string; hint?: string; error_description?: string };
    return data.message ?? data.error_description ?? `Error ${response.status}`;
  } catch {
    return `Error ${response.status}`;
  }
}

/**
 * Llamada autenticada a PostgREST. Reintenta una vez si el token expiró.
 */
async function adminRest(
  path: string,
  init: { method?: string; body?: unknown; prefer?: string } = {},
): Promise<Response> {
  const supabase = getSupabaseConfig();
  if (!supabase.isConfigured) {
    throw new Error('Supabase no está configurado.');
  }

  for (let attempt = 0; attempt < 2; attempt++) {
    const token = await getAccessToken(attempt === 1);
    if (!token) throw new AdminSessionError();

    let response: Response;
    try {
      response = await fetch(`${supabase.url}/rest/v1/${path}`, {
        method: init.method ?? 'GET',
        headers: {
          apikey: supabase.publishableKey,
          Authorization: `Bearer ${token}`,
          ...(init.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
          ...(init.prefer ? { Prefer: init.prefer } : {}),
        },
        body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
      });
    } catch {
      throw new Error('No se pudo conectar con el servidor.');
    }

    if (response.status === 401 && attempt === 0) continue;
    if (!response.ok) {
      throw new Error(await readErrorMessage(response));
    }
    return response;
  }

  throw new AdminSessionError();
}

export async function fetchOrders(): Promise<Order[]> {
  const response = await adminRest(`orders?select=${ORDER_SELECT}&order=created_at.desc&limit=1000`);
  const rows = (await response.json()) as RawOrder[];
  return rows.map(mapOrder);
}

export async function fetchOrderById(orderId: string): Promise<Order | null> {
  const response = await adminRest(
    `orders?id=eq.${encodeURIComponent(orderId)}&select=${ORDER_SELECT}&limit=1`,
  );
  const rows = (await response.json()) as RawOrder[];
  return rows.length > 0 ? mapOrder(rows[0]) : null;
}

export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
  await adminRest(`orders?id=eq.${encodeURIComponent(orderId)}`, {
    method: 'PATCH',
    body: { status },
    prefer: 'return=minimal',
  });
}

export async function createManualOrder(input: CreateOrderInput): Promise<string> {
  const response = await adminRest('rpc/create_order', {
    method: 'POST',
    body: {
      p_customer_name: input.customerName,
      p_customer_phone: input.customerPhone,
      p_items: input.items.map((item) => ({
        productId: item.productId,
        productName: item.productName,
        tierLabel: item.tierLabel ?? null,
        unitPrice: item.unitPrice,
        quantity: item.quantity,
      })),
      p_delivery_zone: input.deliveryZone ?? null,
      p_notes: input.notes ?? null,
      p_whatsapp_target_number: null,
    },
  });

  const orderId = (await response.json()) as string;
  if (!orderId) throw new Error('No se pudo crear el pedido.');

  // Marcar el origen como manual; si falla, el pedido ya quedó creado.
  try {
    await adminRest(`orders?id=eq.${encodeURIComponent(orderId)}`, {
      method: 'PATCH',
      body: { source: 'manual' },
      prefer: 'return=minimal',
    });
  } catch {
    // Sin efecto en el flujo.
  }

  return orderId;
}

export async function deleteOrder(orderId: string): Promise<void> {
  await adminRest(`orders?id=eq.${encodeURIComponent(orderId)}`, {
    method: 'DELETE',
    prefer: 'return=minimal',
  });
}
