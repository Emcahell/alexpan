import React from 'react';
import { BAKERY_CONFIG } from '../../../data/bakery';
import { buildGeneralWhatsAppUrl } from '../../../lib/whatsapp';
import { WhatsAppIcon } from './WhatsAppIcon';

export const CtaBanner: React.FC = () => {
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

            {/* Accesos directos a WhatsApp sin mostrar los números */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              {BAKERY_CONFIG.phones.map((phone, idx) => (
                <a
                  key={phone.e164}
                  href={buildGeneralWhatsAppUrl(undefined, phone.e164)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex cursor-pointer items-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-bold tracking-wide transition-all duration-300 hover:-translate-y-0.5 ${
                    idx === 0
                      ? 'bg-[#b5282e] text-[#ebebeb] shadow-lg hover:bg-[#8f1d22]'
                      : 'border border-[#ebebeb]/35 bg-[#12291d]/80 text-[#ebebeb] hover:bg-[#12291d]'
                  }`}
                  aria-label={`Contactar por ${phone.label}`}
                >
                  <WhatsAppIcon />
                  <span>{phone.label}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
