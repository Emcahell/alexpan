export interface CartItem {
  key: string;
  productId: string;
  name: string;
  tierLabel?: string;
  unitPrice: number;
  quantity: number;
}
