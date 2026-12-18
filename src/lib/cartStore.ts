import type { CartItem } from '../types/cart';
import type { Product, ProductTier } from '../types/product';

export const CART_STORAGE_KEY = 'alexpan:cart-items';
const CART_EVENT = 'alexpan:cart-change';
const EMPTY_CART: CartItem[] = [];

const isValidCartItem = (value: unknown): value is CartItem => {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.key === 'string' &&
    typeof item.productId === 'string' &&
    typeof item.name === 'string' &&
    (item.tierLabel === undefined || typeof item.tierLabel === 'string') &&
    typeof item.unitPrice === 'number' &&
    typeof item.quantity === 'number' &&
    item.quantity > 0
  );
};

const readStorage = (): CartItem[] => {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return EMPTY_CART;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY_CART;
    const valid = parsed.filter(isValidCartItem);
    return valid.length > 0 ? valid : EMPTY_CART;
  } catch {
    return EMPTY_CART;
  }
};

// Caché por isla para que la instantánea sea estable entre lecturas.
let cache: CartItem[] | null = null;

export const getCartSnapshot = (): CartItem[] => {
  if (cache === null) cache = readStorage();
  return cache;
};

export const getServerCartSnapshot = (): CartItem[] => EMPTY_CART;

export const writeCart = (items: CartItem[]) => {
  cache = items;
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Almacenamiento no disponible: el carrito sigue funcionando en memoria.
  }
  window.dispatchEvent(new Event(CART_EVENT));
};

export const subscribeCart = (listener: () => void) => {
  const onLocalChange = () => {
    cache = readStorage();
    listener();
  };
  const onStorage = (e: StorageEvent) => {
    if (e.key === CART_STORAGE_KEY) onLocalChange();
  };
  window.addEventListener(CART_EVENT, onLocalChange);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(CART_EVENT, onLocalChange);
    window.removeEventListener('storage', onStorage);
  };
};

export const addProductToCart = (product: Product, tier: ProductTier) => {
  const hasMultipleTiers = product.tiers.length > 1;
  const key = hasMultipleTiers ? `${product.id}::${tier.id}` : product.id;
  const prev = getCartSnapshot();
  const existing = prev.find((item) => item.key === key);
  const next = existing
    ? prev.map((item) => (item.key === key ? { ...item, quantity: item.quantity + 1 } : item))
    : [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          tierLabel: hasMultipleTiers ? tier.shortLabel : undefined,
          unitPrice: tier.unitPrice,
          quantity: 1,
        },
      ];
  writeCart(next);
};

export const incrementCartItem = (key: string) => {
  writeCart(
    getCartSnapshot().map((item) =>
      item.key === key ? { ...item, quantity: item.quantity + 1 } : item,
    ),
  );
};

export const decrementCartItem = (key: string) => {
  writeCart(
    getCartSnapshot().map((item) =>
      item.key === key ? { ...item, quantity: Math.max(1, item.quantity - 1) } : item,
    ),
  );
};

export const removeCartItem = (key: string) => {
  writeCart(getCartSnapshot().filter((item) => item.key !== key));
};

export const clearCart = () => {
  writeCart([]);
};
