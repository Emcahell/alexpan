import React, { useState, useSyncExternalStore } from 'react';
import { BAKERY_CONFIG } from '../../../data/bakery';
import { PRODUCTS } from '../../../data/products';
import { WhatsAppIcon } from './WhatsAppIcon';
import {
  addProductToCart,
  clearCart,
  decrementCartItem,
  getCartSnapshot,
  getServerCartSnapshot,
  incrementCartItem,
  removeCartItem,
  subscribeCart,
} from '../../../lib/cartStore';
import type { Product, ProductCategory, ProductTier } from '../../../types/product';
import { CartWidget } from './CartWidget';

const CATEGORIES: { id: ProductCategory; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'pan', label: 'Pan' },
  { id: 'pasapalos', label: 'Pasapalos' },
  { id: 'dulces', label: 'Dulces' },
];

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product, tier: ProductTier) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart }) => {
  const [selectedTierIndex, setSelectedTierIndex] = useState(0);
  const [justAdded, setJustAdded] = useState(false);

  const activeTier: ProductTier = product.tiers[selectedTierIndex] ?? product.tiers[0];

  const handleAddClick = () => {
    onAddToCart(product, activeTier);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1800);
  };

  return (
    <article className="group flex flex-col justify-between rounded-3xl border border-[#d8d4ce]/80 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl">
      <div>
        {/* Imagen del producto */}
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#1d1b18]/5">
          <img
            src={product.image}
            alt={product.imageAlt}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
          {product.badge && (
            <span className="absolute top-3 left-3 rounded-full bg-[#8f1d22] px-3 py-1 text-[11px] font-semibold tracking-wide text-[#ebebeb] shadow-md">
              {product.badge}
            </span>
          )}
        </div>

        {/* Fila de Precio + Categoría */}
        <div className="mt-5 flex items-center justify-between gap-3">
          <div>
            <span className="text-2xl font-bold tracking-tight text-[#8f1d22] tabular-nums">
              {product.displayPrice}
            </span>
            {product.wholesaleNote && (
              <p className="text-xs font-semibold text-[#1b3b2b]">{product.wholesaleNote}</p>
            )}
          </div>
          <span className="rounded-full border border-[#d8d4ce] bg-[#f7f6f4] px-3.5 py-1 text-xs font-medium text-[#5c5852]">
            {product.categoryLabel}
          </span>
        </div>

        {/* Nombre y descripción */}
        <h3 className="mt-3 font-serif text-2xl leading-tight font-semibold text-[#1d1b18]">
          {product.name}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[#5c5852]">{product.description}</p>
      </div>

      {/* Controles: presentación + agregar al carrito */}
      <div className="mt-5 border-t border-[#ebebeb] pt-4">
        {product.tiers.length > 1 && (
          <div className="mb-3 flex flex-wrap gap-1.5">
            {product.tiers.map((tier, idx) => {
              const isSelected = activeTier.id === tier.id;
              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => setSelectedTierIndex(idx)}
                  className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    isSelected
                      ? 'bg-[#1b3b2b] text-[#ebebeb]'
                      : 'bg-[#ebebeb] text-[#5c5852] hover:bg-[#d8d4ce]'
                  }`}
                >
                  {tier.shortLabel}
                </button>
              );
            })}
          </div>
        )}

        <button
          type="button"
          onClick={handleAddClick}
          className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-bold tracking-wide uppercase shadow-sm transition-all duration-300 active:scale-[0.99] ${
            justAdded
              ? 'bg-[#8f1d22] text-[#ebebeb]'
              : 'bg-[#1b3b2b] text-[#ebebeb] hover:bg-[#8f1d22]'
          }`}
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path
              d="M3 4h2l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.4a1.5 1.5 0 0 0 1.5-1.2L20.5 8H6.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="10" cy="20" r="1.4" fill="currentColor" stroke="none" />
            <circle cx="17" cy="20" r="1.4" fill="currentColor" stroke="none" />
          </svg>
          <span>{justAdded ? 'Agregado al carrito' : 'Agregar al carrito'}</span>
        </button>
      </div>
    </article>
  );
};

export const MenuSection: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('all');
  const [selectedPhoneE164, setSelectedPhoneE164] = useState<string>(BAKERY_CONFIG.phones[0]?.e164 ?? '');
  const cartItems = useSyncExternalStore(subscribeCart, getCartSnapshot, getServerCartSnapshot);

  const filteredProducts =
    activeCategory === 'all'
      ? PRODUCTS
      : PRODUCTS.filter((product) => product.category === activeCategory);

  const handleAddToCart = (product: Product, tier: ProductTier) => addProductToCart(product, tier);

  return (
    <section id="menu" className="bg-[#ebebeb] py-20 text-[#1d1b18] sm:py-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* Encabezado centrado */}
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-br-lg rounded-tl-lg bg-[#8f1d22]/10 px-4 py-1 text-xs font-bold tracking-widest text-[#8f1d22] uppercase">
            {BAKERY_CONFIG.seasonAvailability} · {BAKERY_CONFIG.qualityBadge}
          </span>
          <h2 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-[#1d1b18] sm:text-5xl">
            Nuestro Menú Navideño
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#5c5852] sm:text-base">
            {BAKERY_CONFIG.traditionTagline}. Elige tus productos favoritos, agrégalos al carrito y envía tu pedido
            por WhatsApp.
          </p>

          {/* Franja clara de precios oficiales */}
          <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-[#d8d4ce] bg-white px-5 py-3 text-xs font-semibold shadow-xs sm:text-sm">
            <span className="text-[#8f1d22]">Pan de Jamón:</span>
            <span className="rounded-full bg-[#ebebeb] px-3 py-1 text-[#1d1b18]">
              {BAKERY_CONFIG.pricingSummary.unit}
            </span>
            <span className="rounded-full bg-[#1b3b2b] px-3 py-1 text-[#ebebeb]">
              {BAKERY_CONFIG.pricingSummary.wholesale}
            </span>
          </div>
        </div>

        {/* Barra de Filtros tipo Píldora + Selector de línea WhatsApp */}
        <div className="mt-9 flex flex-col items-center justify-between gap-4 sm:mt-10 md:flex-row">
          <div
            className="inline-flex flex-wrap items-center justify-center gap-1 rounded-full border border-[#8f1d22]/45 bg-white p-1 shadow-xs"
            role="tablist"
            aria-label="Filtrar productos por categoría"
          >
            {CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200 sm:px-5 sm:text-sm ${
                    isActive
                      ? 'bg-[#8f1d22] text-[#ebebeb] shadow-sm'
                      : 'text-[#5c5852] hover:text-[#1d1b18]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Selector de número de WhatsApp para pedidos */}
          <div className="flex w-full max-w-sm flex-col gap-2 rounded-2xl border border-[#d8d4ce] bg-white p-3 text-xs sm:w-auto sm:max-w-none sm:flex-row sm:items-center sm:rounded-full sm:px-4 sm:py-2">
            <span className="flex items-center gap-2 font-medium text-[#5c5852]">
              <WhatsAppIcon className="h-4 w-4 text-[#1b3b2b]" />
              Atención WhatsApp:
            </span>
            <div
              className="flex w-full gap-2 sm:w-auto"
              role="group"
              aria-label="Seleccionar WhatsApp para el pedido"
            >
              {BAKERY_CONFIG.phones.map((phone) => {
                const active = selectedPhoneE164 === phone.e164;
                return (
                  <button
                    key={phone.e164}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedPhoneE164(phone.e164)}
                    className={`flex min-h-10 min-w-0 flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8f1d22] ${
                      active
                        ? 'bg-[#1b3b2b] text-[#ebebeb]'
                        : 'bg-[#ebebeb] text-[#5c5852] hover:text-[#1d1b18]'
                    }`}
                  >
                    {phone.label.replace(/^WhatsApp\s*/, '')}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Grilla 3 columnas de tarjetas */}
        <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} onAddToCart={handleAddToCart} />
          ))}
        </div>
      </div>

      <CartWidget
        items={cartItems}
        targetPhoneE164={selectedPhoneE164}
        onIncrement={incrementCartItem}
        onDecrement={decrementCartItem}
        onRemove={removeCartItem}
        onClear={clearCart}
      />
    </section>
  );
};
