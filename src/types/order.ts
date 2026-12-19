export type OrderStatus = 'pendiente' | 'aceptado' | 'en_proceso' | 'hecho' | 'entregado';

export interface OrderItemInput {
  productId: string;
  productName: string;
  tierLabel?: string | null;
  unitPrice: number;
  quantity: number;
}

export interface CreateOrderInput {
  customerName: string;
  customerPhone: string;
  items: OrderItemInput[];
  deliveryZone?: string;
  notes?: string;
  whatsappTargetNumber?: string;
}

export interface OrderItem {
  id: string;
  productId: string | null;
  productName: string;
  tierLabel: string | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  createdAt: string;
}

export interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  deliveryZone: string | null;
  notes: string | null;
  whatsappTargetNumber: string | null;
  total: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
}

export interface AdminUser {
  id: string;
  email: string;
  role: 'admin';
}
