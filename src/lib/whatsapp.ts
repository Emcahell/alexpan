import { BAKERY_CONFIG } from '../data/bakery';
import type { Order } from '../types/order';

function getDefaultWhatsAppPhone(): string {
  const phone = BAKERY_CONFIG.phones[0]?.e164;
  if (!phone) {
    throw new Error('Configura al menos un número de WhatsApp para recibir pedidos.');
  }
  return phone;
}

export interface WhatsAppOrderParams {
  productName: string;
  tierLabel?: string;
  quantity?: number;
  unitPrice?: number;
  customerName?: string;
  notes?: string;
  targetPhoneE164?: string;
}

/**
 * Construye la URL de WhatsApp con un mensaje navideño predefinido para Alex Pan.
 */
export function buildWhatsAppOrderUrl(params: WhatsAppOrderParams): string {
  const phone = params.targetPhoneE164 || getDefaultWhatsAppPhone();
  const qty = params.quantity ?? 1;
  const total =
    typeof params.unitPrice === 'number'
      ? (params.unitPrice * qty).toFixed(2)
      : null;

  const lines = [
    `¡Hola Alex Pan! Estoy interesado(a) en hacer un pedido:`,
    `• Producto: *${params.productName}*`,
  ];

  if (params.tierLabel) {
    lines.push(`• Presentación: ${params.tierLabel}`);
  }

  if (qty > 0) {
    lines.push(`• Cantidad: ${qty}`);
  }

  if (total) {
    lines.push(`• Total estimado: $${total}`);
  }

  if (params.customerName?.trim()) {
    lines.push(`• Mi nombre: ${params.customerName.trim()}`);
  }

  if (params.notes?.trim()) {
    lines.push(`• Nota: ${params.notes.trim()}`);
  }

  lines.push(`• Zona: San Felipe (entrega local)`);
  lines.push(`¿Tienen disponibilidad?`);

  const text = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${phone}?text=${text}`;
}

export interface WhatsAppCartItem {
  name: string;
  tierLabel?: string;
  quantity: number;
  unitPrice: number;
}

export interface WhatsAppCartOrderParams {
  items: WhatsAppCartItem[];
  customerName: string;
  targetPhoneE164?: string;
}

/**
 * Construye la URL de WhatsApp con una lista de productos del carrito.
 * El teléfono del cliente no se envía en el mensaje (se reserva para uso futuro).
 */
export function buildCartWhatsAppUrl(params: WhatsAppCartOrderParams): string {
  const phone = params.targetPhoneE164 || getDefaultWhatsAppPhone();
  const total = params.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  const lines = [
    `¡Hola Alex Pan! Quiero hacer un pedido:`,
    `• Nombre: *${params.customerName.trim()}*`,
    `• Productos:`,
  ];

  for (const item of params.items) {
    const label = item.tierLabel ? `${item.name} (${item.tierLabel})` : item.name;
    const lineTotal = (item.unitPrice * item.quantity).toFixed(2);
    lines.push(`  - ${label} x${item.quantity} — $${lineTotal}`);
  }

  lines.push(`• Total a pagar: $${total.toFixed(2)}`);
  lines.push(`¿Tienen disponibilidad?`);

  const text = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${phone}?text=${text}`;
}

export function normalizePhoneE164(raw: string): string | null {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return null;
  if (digits.startsWith('58') && digits.length >= 12) return digits;
  if (digits.startsWith('0') && digits.length === 11) return `58${digits.slice(1)}`;
  if (digits.length === 10 && digits.startsWith('4')) return `58${digits}`;
  if (digits.length >= 11) return digits;
  return null;
}

/**
 * Construye la URL de WhatsApp para avisar al cliente que su pedido ya está listo.
 * Devuelve null si el teléfono del cliente no es válido.
 */
export function buildOrderReadyWhatsAppUrl(order: Order): string | null {
  const phone = normalizePhoneE164(order.customerPhone);
  if (!phone) return null;

  const address = BAKERY_CONFIG.pickupAddress.trim() || 'nuestro local en San Felipe';
  const name = order.customerName.trim().split(/\s+/)[0] || order.customerName.trim();

  const lines = [
    `¡Hola ${name}!`,
    `Tu pedido de Alex Pan ya está listo.`,
    ``,
    `*Tu pedido:*`,
  ];

  for (const item of order.items) {
    const label = item.tierLabel ? `${item.productName} (${item.tierLabel})` : item.productName;
    lines.push(`- ${label} x${item.quantity} — $${item.lineTotal.toFixed(2)}`);
  }

  lines.push(`*Total:* $${order.total.toFixed(2)}`);
  lines.push(``);
  lines.push(`Puedes pasar a retirarlo en ${address}.`);
  lines.push(`¡Te esperamos!`);

  const text = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${phone}?text=${text}`;
}

export function buildGeneralWhatsAppUrl(
  customMessage = '¡Hola Alex Pan! Quiero hacer un pedido de Pan de Jamón / dulces navideños en San Felipe.',
  targetPhoneE164: string = getDefaultWhatsAppPhone(),
): string {
  return `https://wa.me/${targetPhoneE164}?text=${encodeURIComponent(customMessage)}`;
}
