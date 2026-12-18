export type OrderStatus =
  | 'pendiente'
  | 'confirmado'
  | 'en_preparacion'
  | 'entregado'
  | 'cancelado';

export interface CreateOrderInput {
  productId: string;
  productName: string;
  tierLabel: string;
  unitPrice: number;
  quantity: number;
  totalEstimated: number;
  customerName?: string;
  customerPhone?: string;
  deliveryZone: string;
  notes?: string;
  whatsappTargetNumber: string;
}

export interface OrderRecord extends CreateOrderInput {
  id: string;
  status: OrderStatus;
  createdAt: string;
  source: 'landing_whatsapp';
}

export interface AdminUser {
  id: string;
  email: string;
  role: 'admin';
}
