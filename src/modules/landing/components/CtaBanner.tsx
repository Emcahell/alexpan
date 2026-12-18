import React, { useState } from 'react';
import { BAKERY_CONFIG } from '../../../data/bakery';
import { submitOrderAndGetWhatsAppUrl } from '../../../services/orders';

export const CtaBanner: React.FC = () => {
  const [openingLine, setOpeningLine] = useState<string | null>(null);

  const handleDirectWhatsApp = async (phoneE164: string, label: string) => {
    setOpeningLine(phoneE164);
    const popup = window.open('', '_blank', 'noopener,noreferrer');

    const result = await submitOrderAndGetWhatsAppUrl({
      productId: 'consulta-general',
      productName: 'Pan de Jamón / Dulces Navideños',
      tierLabel: 'Consulta directa',
      quantity: 1,
      unitPrice: 7.5,
      totalEstimated: 7.5,
      deliveryZone: 'San Felipe - Entregas locales',
      notes: `Contacto directo desde banner (${label})`,
      whatsappTargetNumber: phoneE164,
    });

    if (popup) {
      popup.location.href = result.whatsappUrl;
    } else {
      window.location.href = result.whatsappUrl;
    }

    setOpeningLine(null);
  };

  return (
    <section id="contacto" className="bg-[#ebebeb] pb-16 pt-2 sm:pb-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#1b3b2b] via-[#173224] to-[#6e1317] px-6 py-16 text-center text-[#ebebeb] shadow-2xl sm:px-12 sm:py-20">
          {/* Textura sutil navideña */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(212,163,89,0.18),transparent_40%),radial-gradient(circle_at_85%_85%,rgba(181,40,46,0.28),transparent_45%)]"
          />

          <div className="relative mx-auto max-w-2xl">
            <span className="inline-block rounded-br-lg rounded-tl-lg border border-[#d4a359]/45 bg-[#12291d]/75 px-4 py-2 text-xs font-semibold tracking-widest text-[#d4a359] uppercase">
              {BAKERY_CONFIG.seasonAvailability} · {BAKERY_CONFIG.locationTag}
            </span>

            <h2 className="mt-4 font-serif text-4xl font-semibold tracking-tight text-[#ebebeb] sm:text-5xl lg:text-6xl">
              {BAKERY_CONFIG.ctaHeadline}
            </h2>

            <p className="mt-4 text-sm leading-relaxed text-[#ebebeb]/85 sm:text-base">
              <strong className="font-semibold text-[#ebebeb]">{BAKERY_CONFIG.heroHeadline}</strong>. Reserva tu{' '}
              <strong className="font-semibold text-[#d4a359]">Pan de Jamón</strong> ({BAKERY_CONFIG.pricingSummary.unit}{' '}
              · {BAKERY_CONFIG.pricingSummary.wholesale}) y nuestros dulces navideños con entrega local en San Felipe.
            </p>

            {/* Botones directos a los dos números de WhatsApp */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              {BAKERY_CONFIG.phones.map((phone, idx) => (
                <button
                  key={phone.e164}
                  type="button"
                  onClick={() => handleDirectWhatsApp(phone.e164, phone.display)}
                  disabled={openingLine === phone.e164}
                  className={`inline-flex cursor-pointer items-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-bold tracking-wide transition-all duration-300 hover:-translate-y-0.5 disabled:opacity-60 ${
                    idx === 0
                      ? 'bg-[#b5282e] text-[#ebebeb] shadow-lg hover:bg-[#8f1d22]'
                      : 'border border-[#ebebeb]/35 bg-[#12291d]/80 text-[#ebebeb] hover:bg-[#12291d]'
                  }`}
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                    <path d="M12.04 2a9.9 9.9 0 0 0-8.57 14.86L2 22l5.28-1.38A9.92 9.92 0 1 0 12.04 2Zm5.79 14.08c-.24.68-1.41 1.3-1.95 1.38-.5.08-1.13.11-1.83-.11-.42-.14-.97-.32-1.67-.62-2.94-1.27-4.86-4.24-5.01-4.43-.15-.2-1.2-1.59-1.2-3.04 0-1.45.76-2.16 1.03-2.46.27-.3.59-.37.78-.37h.56c.18 0 .42-.07.66.5.24.59.83 2.04.9 2.19.08.15.13.32.02.52-.1.2-.15.32-.3.5-.15.17-.32.38-.45.51-.15.15-.31.32-.13.62.17.3.78 1.29 1.67 2.08 1.15 1.02 2.11 1.34 2.41 1.49.3.15.47.13.65-.08.18-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.27.1 1.72.81 2.01.96.3.15.5.22.57.34.08.12.08.7-.16 1.38Z" />
                  </svg>
                  <span>
                    {openingLine === phone.e164
                      ? 'Abriendo chat...'
                      : `WhatsApp ${phone.display}`}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
