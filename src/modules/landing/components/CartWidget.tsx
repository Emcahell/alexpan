import React, { useEffect, useRef, useState } from "react";
import { createOrder } from "../../../services/orders";
import { buildCartWhatsAppUrl } from "../../../lib/whatsapp";
import type { CartItem } from "../../../types/cart";

const FLOAT_TOP_STORAGE_KEY = "alexpan:cart-float-top";
const DRAG_HINT_STORAGE_KEY = "alexpan:cart-drag-hint-dismissed";
const FLOAT_BUTTON_SIZE = 72;
const FLOAT_MARGIN = 8;
const DRAG_THRESHOLD = 10;

interface CartWidgetProps {
  items: CartItem[];
  targetPhoneE164: string;
  onIncrement: (key: string) => void;
  onDecrement: (key: string) => void;
  onRemove: (key: string) => void;
  onClear: () => void;
}

export const CartWidget: React.FC<CartWidgetProps> = ({
  items,
  targetPhoneE164,
  onIncrement,
  onDecrement,
  onRemove,
  onClear,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutAttempted, setCheckoutAttempted] = useState(false);
  const [floatTop, setFloatTop] = useState(96);
  const [floatTopLoaded, setFloatTopLoaded] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [showDragHint, setShowDragHint] = useState(false);
  const dragRef = useRef<{
    startY: number;
    startTop: number;
    moved: boolean;
  } | null>(null);
  const suppressClickRef = useRef(false);
  const submittingRef = useRef(false);

  const clampTop = (value: number) => {
    const max = Math.max(
      FLOAT_MARGIN,
      window.innerHeight - FLOAT_BUTTON_SIZE - FLOAT_MARGIN,
    );
    return Math.min(Math.max(value, FLOAT_MARGIN), max);
  };

  // Restaurar la última posición guardada del botón flotante.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(FLOAT_TOP_STORAGE_KEY);
      const saved = raw !== null ? Number(raw) : Number.NaN;
      if (Number.isFinite(saved)) {
        setFloatTop(clampTop(saved));
      }
    } catch {
      // Si el almacenamiento no está disponible, se usa la posición por defecto.
    }
    setFloatTopLoaded(true);
  }, []);

  // Guardar la posición cada vez que cambie.
  useEffect(() => {
    if (!floatTopLoaded) return;
    try {
      window.localStorage.setItem(
        FLOAT_TOP_STORAGE_KEY,
        String(Math.round(floatTop)),
      );
    } catch {
      // Almacenamiento no disponible: el botón sigue funcionando en memoria.
    }
  }, [floatTop, floatTopLoaded]);

  useEffect(() => {
    const onResize = () => setFloatTop((prev) => clampTop(prev));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(DRAG_HINT_STORAGE_KEY) === "true") return;
    } catch {
      // The hint can still be shown when storage is unavailable.
    }

    setShowDragHint(true);
    const timeout = window.setTimeout(() => setShowDragHint(false), 7000);
    return () => window.clearTimeout(timeout);
  }, []);

  const dismissDragHint = () => {
    setShowDragHint(false);
    try {
      window.localStorage.setItem(DRAG_HINT_STORAGE_KEY, "true");
    } catch {
      // The hint remains dismissible for the current page view.
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    suppressClickRef.current = false;
    dragRef.current = { startY: e.clientY, startTop: floatTop, moved: false };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const dy = e.clientY - drag.startY;
    if (!drag.moved && Math.abs(dy) > DRAG_THRESHOLD) {
      drag.moved = true;
      suppressClickRef.current = true;
      setIsDragging(true);
    }
    if (drag.moved) setFloatTop(clampTop(drag.startTop + dy));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    dragRef.current = null;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (drag?.moved) dismissDragHint();
  };

  const handlePointerCancel = () => {
    dragRef.current = null;
    setIsDragging(false);
  };

  const isPhoneValid = /^\d{11}$/.test(customerPhone);
  const showPhoneError = phoneTouched && !isPhoneValid;

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const total = items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0,
  );

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  useEffect(() => {
    if (items.length === 0) {
      setShowForm(false);
      setCheckoutAttempted(false);
    }
  }, [items.length]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current || checkoutAttempted) return;

    const name = customerName.trim();
    // El campo solo acepta dígitos; se normaliza de nuevo por seguridad.
    const phone = customerPhone.replace(/\D/g, "");

    if (!name) {
      setFormError("Escribe tu nombre.");
      return;
    }
    if (!/^\d{11}$/.test(phone)) {
      setPhoneTouched(true);
      setFormError("");
      return;
    }

    setFormError("");
    submittingRef.current = true;
    setIsSubmitting(true);

    let whatsappOpened = false;
    try {
      const url = buildCartWhatsAppUrl({
        items: items.map((item) => ({
          name: item.name,
          tierLabel: item.tierLabel,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        })),
        customerName: name,
        targetPhoneE164,
      });

      // Abrir WhatsApp durante el gesto del usuario para evitar bloqueadores de ventanas emergentes.
      window.open(url, "_blank", "noopener,noreferrer");
      whatsappOpened = true;
      setCheckoutAttempted(true);

      const result = await createOrder({
        customerName: name,
        customerPhone: phone,
        items: items.map((item) => ({
          productId: item.productId,
          productName: item.name,
          tierLabel: item.tierLabel ?? null,
          unitPrice: item.unitPrice,
          quantity: item.quantity,
        })),
        deliveryZone: "San Felipe (entrega local)",
        whatsappTargetNumber: targetPhoneE164,
      });

      if (!result.persisted) {
        setFormError(
          "WhatsApp se abrió, pero no se pudo guardar el pedido en el panel. No lo envíes otra vez desde aquí para evitar duplicados.",
        );
        return;
      }

      setCustomerName("");
      setCustomerPhone("");
      setPhoneTouched(false);
      setShowForm(false);
      setIsOpen(false);
      onClear();
    } catch {
      setFormError(
        whatsappOpened
          ? "WhatsApp se abrió, pero no se pudo guardar el pedido en el panel. No lo envíes otra vez desde aquí para evitar duplicados."
          : "No se pudo preparar el enlace de WhatsApp. Revisa los datos e inténtalo de nuevo.",
      );
      if (whatsappOpened) setCheckoutAttempted(true);
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* Botón flotante superior derecho (se puede arrastrar solo en vertical) */}
      <button
        type="button"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onClick={() => {
          if (suppressClickRef.current) {
            suppressClickRef.current = false;
            return;
          }
          setIsOpen(true);
        }}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setIsOpen(true);
          }
        }}
        style={{ top: `${floatTop}px` }}
        aria-label={`Abrir carrito (${totalItems} productos). Arrastra hacia arriba o abajo para mover el botón.`}
        aria-describedby={showDragHint ? "cart-drag-hint" : undefined}
        title="Arrastra hacia arriba o abajo para mover"
        className={`fixed right-4 z-40 flex h-18 w-18 touch-none items-center justify-center rounded-full bg-[#1b3b2b] text-[#ebebeb] shadow-xl select-none hover:bg-[#12291d] sm:right-6 ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        {showDragHint && (
          <span
            id="cart-drag-hint"
            className="pointer-events-none absolute right-full top-1/2 mr-3 flex w-36 -translate-y-1/2 flex-col rounded-xl bg-[#1d1b18] px-3 py-2 text-left text-[11px] leading-snug text-[#ebebeb] shadow-lg"
          >
            <span className="font-semibold">Toca para abrir</span>
            <span className="text-[#d4a359]">Arrastra para mover</span>
          </span>
        )}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1 rounded-full border-2 animate-borde-carrito"
        />

        <svg
          viewBox="0 0 24 24"
          className="h-8 w-8"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <path
            d="M3 4h2l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.4a1.5 1.5 0 0 0 1.5-1.2L20.5 8H6.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="10" cy="20" r="1.4" fill="currentColor" stroke="none" />
          <circle cx="17" cy="20" r="1.4" fill="currentColor" stroke="none" />
        </svg>
        <svg
          viewBox="0 0 16 16"
          className="absolute bottom-1 h-4 w-4 text-[#d4a359]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M8 2v12M5 5l3-3 3 3M5 11l3 3 3-3" />
        </svg>
        {totalItems > 0 && (
          <span className="absolute -top-1 -right-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-[#8f1d22] px-1.5 text-xs font-bold text-[#ebebeb] tabular-nums">
            {totalItems}
          </span>
        )}
      </button>

      {/* Fondo oscuro + panel lateral derecho */}
      <div
        aria-hidden={!isOpen}
        onClick={() => setIsOpen(false)}
        className={`fixed inset-0 z-50 bg-[#1d1b18]/50 transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <aside
        aria-label="Carrito de compra"
        className={`fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-white text-[#1d1b18] shadow-2xl transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Encabezado */}
        <div className="flex items-center justify-between border-b border-[#ebebeb] px-5 py-4">
          <h2 className="font-serif text-2xl font-semibold">Tu carrito</h2>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Cerrar carrito"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#5c5852] transition-colors hover:bg-[#ebebeb] hover:text-[#1d1b18]"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M6 6l12 12M6 18L18 6" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* Lista de productos */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <p className="mt-10 text-center text-sm text-[#5c5852]">
              Tu carrito está vacío. Agrega productos del menú.
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {items.map((item) => (
                <li
                  key={item.key}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[#d8d4ce]/80 bg-[#f7f6f4] p-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1d1b18]">
                      {item.name}
                    </p>
                    {item.tierLabel && (
                      <p className="text-xs text-[#5c5852]">{item.tierLabel}</p>
                    )}
                    <p className="mt-1 text-sm font-bold text-[#8f1d22] tabular-nums">
                      ${item.unitPrice.toFixed(2)} c/u
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <div className="inline-flex items-center rounded-full border border-[#d8d4ce] bg-white">
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => onDecrement(item.key)}
                        aria-label={`Disminuir cantidad de ${item.name}`}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-l-full text-base font-bold text-[#1d1b18] transition-colors hover:bg-[#ebebeb] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        -
                      </button>
                      <span className="w-7 text-center text-sm font-bold text-[#1d1b18] tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => onIncrement(item.key)}
                        aria-label={`Aumentar cantidad de ${item.name}`}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-r-full text-base font-bold text-[#1d1b18] transition-colors hover:bg-[#ebebeb] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => onRemove(item.key)}
                      aria-label={`Quitar ${item.name} del carrito`}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#5c5852] transition-colors hover:bg-[#ebebeb] hover:text-[#8f1d22] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      >
                        <path
                          d="M4 7h16M9 7V5h6v2M7 7l1 12h8l1-12M10 11v5M14 11v5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* Formulario de datos del cliente */}
          {showForm && items.length > 0 && (
            <form
              onSubmit={handleSubmit}
              className="mt-5 rounded-2xl border border-[#d8d4ce] bg-[#f7f6f4] p-4"
            >
              <p className="text-sm font-semibold text-[#1d1b18]">Tus datos</p>
              <div className="mt-3 flex flex-col gap-3">
                <label className="flex flex-col gap-1 text-xs font-medium text-[#5c5852]">
                  Nombre
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Tu nombre"
                    required
                    className="rounded-xl border border-[#d8d4ce] bg-white px-3 py-2 text-sm text-[#1d1b18] placeholder:text-[#5c5852]/60 focus:border-[#1b3b2b] focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1 text-xs font-medium text-[#5c5852]">
                  Teléfono
                  <input
                    type="tel"
                    inputMode="numeric"
                    value={customerPhone}
                    onChange={(e) =>
                      setCustomerPhone(
                        e.target.value.replace(/\D/g, "").slice(0, 11),
                      )
                    }
                    onBlur={() => {
                      if (customerPhone.length > 0 || phoneTouched) {
                        setPhoneTouched(true);
                      }
                    }}
                    maxLength={11}
                    placeholder="Ej: 04121234567"
                    aria-invalid={showPhoneError}
                    aria-describedby={
                      showPhoneError ? "cart-phone-error" : undefined
                    }
                    required
                    className={`rounded-xl border bg-white px-3 py-2 text-sm text-[#1d1b18] placeholder:text-[#5c5852]/60 focus:outline-none ${
                      showPhoneError
                        ? "border-[#c62828] ring-2 ring-[#c62828]/35 focus:border-[#c62828]"
                        : "border-[#d8d4ce] focus:border-[#1b3b2b]"
                    }`}
                  />
                  {showPhoneError ? (
                    <span
                      id="cart-phone-error"
                      className="text-[11px] font-medium text-[#c62828]"
                    >
                      El número de teléfono no es correcto. Escribe 11 dígitos,
                      solo números, sin guiones ni espacios.
                    </span>
                  ) : (
                    <span className="text-[11px] text-[#5c5852]/80">
                      Solo números, 11 dígitos. Ej: 04121234567
                    </span>
                  )}
                </label>
              </div>
              {formError && (
                <p role="alert" className="mt-2 text-xs font-medium text-[#8f1d22]">
                  {formError}
                </p>
              )}
              <div className="mt-4 flex flex-col gap-2">
                <button
                  type="submit"
                  disabled={!isPhoneValid || isSubmitting || checkoutAttempted}
                  aria-live="polite"
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1b3b2b] px-5 py-3 text-xs font-bold tracking-wide text-[#ebebeb] uppercase shadow-sm transition-all duration-300 hover:bg-[#8f1d22] active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-[#5c5852]/45 disabled:hover:bg-[#5c5852]/45"
                >
                  {isSubmitting ? (
                    <>
                      <span
                        aria-hidden="true"
                        className="h-4 w-4 animate-spin rounded-full border-2 border-[#ebebeb]/40 border-t-[#ebebeb]"
                      />
                      Guardando pedido…
                    </>
                  ) : checkoutAttempted ? (
                    "Enlace de WhatsApp abierto"
                  ) : (
                    "Enviar pedido por WhatsApp"
                  )}
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setShowForm(false)}
                  className="w-full cursor-pointer rounded-full px-4 py-2 text-xs font-semibold text-[#5c5852] transition-colors hover:bg-[#ebebeb] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Volver al carrito
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Total y botón de pedido */}
        {items.length > 0 && (
          <div className="border-t border-[#ebebeb] px-5 py-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[#5c5852]">
                Total a pagar
              </span>
              <span className="text-2xl font-bold text-[#1b3b2b] tabular-nums">
                ${total.toFixed(2)}
              </span>
            </div>
            {!showForm && (
              <button
                type="button"
                disabled={checkoutAttempted || isSubmitting}
                onClick={() => {
                  setPhoneTouched(false);
                  setFormError("");
                  setShowForm(true);
                }}
                className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1b3b2b] px-5 py-3 text-xs font-bold tracking-wide text-[#ebebeb] uppercase shadow-sm transition-all duration-300 hover:bg-[#8f1d22] active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-[#5c5852]/45"
              >
                {checkoutAttempted ? "Pedido ya iniciado" : "Pedir por WhatsApp"}
              </button>
            )}
          </div>
        )}
      </aside>
    </>
  );
};
