import React, { useMemo, useRef, useState } from 'react';
import { PRODUCTS } from '../../../data/products';
import { AdminSessionError } from '../services/auth';
import { createManualOrder } from '../services/adminOrders';
import { formatCurrency, orderDetailUrl } from '../utils/orderStatus';
import { AdminShell } from './AdminShell';
import { ArrowLeftIcon, PlusIcon, TrashIcon } from './icons';

interface CatalogOption {
  id: string;
  productId: string;
  productName: string;
  tierLabel: string | null;
  unitPrice: number;
  label: string;
}

const CUSTOM_OPTION_ID = 'custom';

const CATALOG_OPTIONS: CatalogOption[] = PRODUCTS.flatMap((product) => {
  const multipleTiers = product.tiers.length > 1;
  return product.tiers.map((tier) => ({
    id: `${product.id}::${tier.id}`,
    productId: product.id,
    productName: product.name,
    tierLabel: multipleTiers ? tier.label : null,
    unitPrice: tier.unitPrice,
    label: `${product.name}${multipleTiers ? ` — ${tier.label}` : ''} · ${formatCurrency(tier.unitPrice)}`,
  }));
});

interface DraftItem {
  key: string;
  optionId: string;
  productId: string;
  productName: string;
  tierLabel: string | null;
  unitPrice: string;
  quantity: string;
  customName: string;
}

let draftCounter = 0;

function makeDraftItem(option?: CatalogOption): DraftItem {
  draftCounter += 1;
  return {
    key: `item-${draftCounter}`,
    optionId: option?.id ?? CUSTOM_OPTION_ID,
    productId: option?.productId ?? '',
    productName: option?.productName ?? '',
    tierLabel: option?.tierLabel ?? null,
    unitPrice: option ? String(option.unitPrice) : '',
    quantity: '1',
    customName: '',
  };
}

const inputClass =
  'w-full rounded-xl border border-[#d8d4ce] bg-white px-3 py-2 text-sm text-[#1d1b18] placeholder:text-[#5c5852]/60 focus:border-[#1b3b2b] focus:outline-none';

const labelClass = 'flex flex-col gap-1 text-xs font-medium text-[#5c5852]';

export const CreateOrderView: React.FC = () => {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryZone, setDeliveryZone] = useState('San Felipe (entrega local)');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<DraftItem[]>(() => [makeDraftItem(CATALOG_OPTIONS[0])]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);

  const total = useMemo(
    () =>
      items.reduce((sum, item) => {
        const qty = Number.parseInt(item.quantity, 10);
        const price = Number.parseFloat(item.unitPrice);
        if (!Number.isFinite(qty) || qty <= 0 || !Number.isFinite(price) || price < 0) return sum;
        return sum + qty * price;
      }, 0),
    [items],
  );

  const addItem = () => {
    setItems((prev) => [...prev, makeDraftItem(CATALOG_OPTIONS[0])]);
  };

  const removeItem = (key: string) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((item) => item.key !== key) : prev));
  };

  const changeOption = (key: string, optionId: string) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.key !== key) return item;
        if (optionId === CUSTOM_OPTION_ID) {
          return {
            ...item,
            optionId,
            productId: '',
            productName: '',
            tierLabel: null,
            unitPrice: '',
            customName: '',
          };
        }
        const option = CATALOG_OPTIONS.find((candidate) => candidate.id === optionId);
        if (!option) return item;
        return {
          ...item,
          optionId,
          productId: option.productId,
          productName: option.productName,
          tierLabel: option.tierLabel,
          unitPrice: String(option.unitPrice),
          customName: '',
        };
      }),
    );
  };

  const updateItem = (key: string, patch: Partial<DraftItem>) => {
    setItems((prev) => prev.map((item) => (item.key === key ? { ...item, ...patch } : item)));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (savingRef.current) return;
    const name = customerName.trim();
    const phone = customerPhone.trim();

    if (!name) {
      setError('Escribe el nombre del cliente.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 7) {
      setError('Escribe un número de teléfono válido.');
      return;
    }

    const payloadItems = [];
    for (const item of items) {
      const isCustom = item.optionId === CUSTOM_OPTION_ID;
      const productName = isCustom ? item.customName.trim() : item.productName;
      const quantity = Number.parseInt(item.quantity, 10);
      const unitPrice = Number.parseFloat(item.unitPrice);

      if (!productName) {
        setError('Cada producto necesita un nombre.');
        return;
      }
      if (!Number.isFinite(quantity) || quantity <= 0) {
        setError('Cada producto necesita una cantidad mayor a cero.');
        return;
      }
      if (!Number.isFinite(unitPrice) || unitPrice < 0) {
        setError('Cada producto necesita un precio válido.');
        return;
      }

      payloadItems.push({
        productId: isCustom ? '' : item.productId,
        productName,
        tierLabel: isCustom ? null : item.tierLabel,
        unitPrice: Math.round(unitPrice * 100) / 100,
        quantity,
      });
    }

    if (payloadItems.length === 0) {
      setError('Agrega al menos un producto.');
      return;
    }

    setError('');
    savingRef.current = true;
    setSaving(true);
    try {
      const orderId = await createManualOrder({
        customerName: name,
        customerPhone: phone,
        items: payloadItems,
        deliveryZone: deliveryZone.trim() || undefined,
        notes: notes.trim() || undefined,
      });
      window.location.assign(orderDetailUrl(orderId));
    } catch (err) {
      if (err instanceof AdminSessionError) {
        window.location.replace('/admin/login');
        return;
      }
      setError(err instanceof Error ? err.message : 'No se pudo crear el pedido.');
      setSaving(false);
    } finally {
      savingRef.current = false;
    }
  };

  return (
    <AdminShell
      active="pedidos"
      title="Crear pedido"
      subtitle="Registra un pedido de un cliente que no lo hizo por la web."
    >
      <a
        href="/admin/pedidos"
        className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#d8d4ce] bg-white px-4 py-2 text-xs font-semibold text-[#1d1b18] transition-colors hover:bg-[#f7f6f4]"
      >
        <ArrowLeftIcon className="h-4 w-4" />
        Volver a pedidos
      </a>

      <form onSubmit={(event) => void handleSubmit(event)} noValidate>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Cliente */}
          <section className="rounded-3xl border border-[#d8d4ce]/80 bg-white p-5 shadow-xs">
            <h3 className="font-serif text-xl font-semibold text-[#1d1b18]">Cliente</h3>
            <div className="mt-4 flex flex-col gap-3">
              <label className={labelClass}>
                Nombre *
                <input
                  type="text"
                  value={customerName}
                  onChange={(event) => setCustomerName(event.target.value)}
                  placeholder="Nombre del cliente"
                  className={inputClass}
                />
              </label>
              <label className={labelClass}>
                Teléfono *
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(event) => setCustomerPhone(event.target.value)}
                  placeholder="Ej: 0412-1234567"
                  className={inputClass}
                />
              </label>
              <label className={labelClass}>
                Zona de entrega
                <input
                  type="text"
                  value={deliveryZone}
                  onChange={(event) => setDeliveryZone(event.target.value)}
                  placeholder="Ej: San Felipe (entrega local)"
                  className={inputClass}
                />
              </label>
              <label className={labelClass}>
                Notas
                <textarea
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  rows={3}
                  placeholder="Detalles adicionales del pedido"
                  className={`${inputClass} resize-y`}
                />
              </label>
            </div>
          </section>

          {/* Productos */}
          <section className="rounded-3xl border border-[#d8d4ce]/80 bg-white p-5 shadow-xs lg:col-span-2">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-serif text-xl font-semibold text-[#1d1b18]">Productos</h3>
              <button
                type="button"
                onClick={addItem}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#d8d4ce] bg-white px-3 py-1.5 text-xs font-semibold text-[#1d1b18] transition-colors hover:bg-[#f7f6f4]"
              >
                <PlusIcon className="h-3.5 w-3.5" />
                Agregar producto
              </button>
            </div>

            <div className="mt-4 flex flex-col gap-3">
              {items.map((item, index) => {
                const isCustom = item.optionId === CUSTOM_OPTION_ID;
                const qty = Number.parseInt(item.quantity, 10);
                const price = Number.parseFloat(item.unitPrice);
                const lineTotal =
                  Number.isFinite(qty) && qty > 0 && Number.isFinite(price) && price >= 0
                    ? qty * price
                    : null;

                return (
                  <div
                    key={item.key}
                    className="rounded-2xl border border-[#ebebeb] bg-[#f7f6f4] p-3.5"
                  >
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
                      <label className={`${labelClass} sm:col-span-5`}>
                        Producto
                        <select
                          value={item.optionId}
                          onChange={(event) => changeOption(item.key, event.target.value)}
                          className={`${inputClass} cursor-pointer`}
                        >
                          {CATALOG_OPTIONS.map((option) => (
                            <option key={option.id} value={option.id}>
                              {option.label}
                            </option>
                          ))}
                          <option value={CUSTOM_OPTION_ID}>Otro producto (personalizado)</option>
                        </select>
                      </label>

                      <label className={`${labelClass} sm:col-span-2`}>
                        Cantidad
                        <input
                          type="number"
                          min={1}
                          step={1}
                          inputMode="numeric"
                          value={item.quantity}
                          onChange={(event) => updateItem(item.key, { quantity: event.target.value })}
                          className={`${inputClass} tabular-nums`}
                        />
                      </label>

                      <label className={`${labelClass} sm:col-span-2`}>
                        Precio unit.
                        <input
                          type="number"
                          min={0}
                          step="0.01"
                          inputMode="decimal"
                          value={item.unitPrice}
                          onChange={(event) => updateItem(item.key, { unitPrice: event.target.value })}
                          placeholder="0.00"
                          className={`${inputClass} tabular-nums`}
                        />
                      </label>

                      <div className="flex items-end justify-between gap-2 sm:col-span-3">
                        <div className="min-w-0">
                          <p className="text-[11px] font-bold tracking-wider text-[#5c5852] uppercase">
                            Subtotal
                          </p>
                          <p className="mt-1 truncate font-serif text-xl leading-none font-semibold text-[#1b3b2b] tabular-nums">
                            {lineTotal !== null ? formatCurrency(lineTotal) : '—'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.key)}
                          disabled={items.length === 1}
                          aria-label={`Quitar producto ${index + 1}`}
                          title="Quitar producto"
                          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#8f1d22]/25 text-[#8f1d22] transition-colors hover:bg-[#8f1d22] hover:text-[#ebebeb] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {isCustom && (
                      <label className={`${labelClass} mt-3`}>
                        Nombre del producto
                        <input
                          type="text"
                          value={item.customName}
                          onChange={(event) =>
                            updateItem(item.key, { customName: event.target.value })
                          }
                          placeholder="Escribe el nombre del producto"
                          className={inputClass}
                        />
                      </label>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#ebebeb] pt-4">
              <span className="text-sm font-semibold text-[#5c5852]">Total del pedido</span>
              <span className="font-serif text-3xl font-semibold text-[#1b3b2b] tabular-nums">
                {formatCurrency(total)}
              </span>
            </div>
          </section>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-2xl border border-[#8f1d22]/20 bg-[#8f1d22]/8 px-4 py-3 text-sm text-[#8f1d22]"
          >
            {error}
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
          <a
            href="/admin/pedidos"
            className="inline-flex items-center justify-center rounded-full border border-[#d8d4ce] bg-white px-5 py-2.5 text-xs font-semibold text-[#1d1b18] transition-colors hover:bg-[#f7f6f4]"
          >
            Cancelar
          </a>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex cursor-pointer items-center justify-center rounded-full bg-[#1b3b2b] px-6 py-2.5 text-xs font-bold tracking-wide text-[#ebebeb] uppercase transition-colors hover:bg-[#12291d] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <>
                <span
                  aria-hidden="true"
                  className="mr-2 inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#ebebeb]/40 border-t-[#ebebeb] align-[-2px]"
                />
                Guardando…
              </>
            ) : (
              'Crear pedido'
            )}
          </button>
        </div>
      </form>
    </AdminShell>
  );
};
