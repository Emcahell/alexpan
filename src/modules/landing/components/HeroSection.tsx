import React, { useCallback, useEffect, useState } from 'react';
import { BAKERY_CONFIG } from '../../../data/bakery';
import { HERO_SLIDES } from '../../../data/heroSlides';
import { PRODUCTS } from '../../../data/products';
import { addProductToCart } from '../../../lib/cartStore';
import { buildGeneralWhatsAppUrl } from '../../../lib/whatsapp';
import logo from '../../../../public/images/isologo-alexpan.png';
import isotipoLogo from '../../../../public/images/isotipo-alexpan.png';
import { WhatsAppIcon } from './WhatsAppIcon';

const PAN_DE_JAMON = PRODUCTS.find((product) => product.id === 'pan-jamon-tradicional')!;
const PAN_DE_JAMON_UNIT = PAN_DE_JAMON.tiers[0];

const TOTAL_SLIDES = HERO_SLIDES.length;
const EXTENDED_MAIN_SLIDES = [...HERO_SLIDES, HERO_SLIDES[0]];
const EXTENDED_SATELLITE_SLIDES = [
  HERO_SLIDES[TOTAL_SLIDES - 1],
  ...HERO_SLIDES,
  HERO_SLIDES[0],
  HERO_SLIDES[1],
];

export const HeroSection: React.FC = () => {
  const [trackIndex, setTrackIndex] = useState(0);
  const [isInstantReset, setIsInstantReset] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroJustAdded, setHeroJustAdded] = useState(false);
  const [selectedTierId, setSelectedTierId] = useState('unidad');
  const selectedPanTier =
    PAN_DE_JAMON.tiers.find((tier) => tier.id === selectedTierId) ??
    PAN_DE_JAMON_UNIT;

  const activeIndex = trackIndex % TOTAL_SLIDES;
  const prevIndex = (activeIndex - 1 + TOTAL_SLIDES) % TOTAL_SLIDES;
  const nextIndex = (activeIndex + 1) % TOTAL_SLIDES;

  const goNext = useCallback(() => {
    setIsInstantReset(false);
    setTrackIndex((prev) => (prev >= TOTAL_SLIDES ? TOTAL_SLIDES : prev + 1));
  }, []);

  const goPrev = useCallback(() => {
    if (trackIndex === 0) {
      setIsInstantReset(true);
      setTrackIndex(TOTAL_SLIDES);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsInstantReset(false);
          setTrackIndex(TOTAL_SLIDES - 1);
        });
      });
      return;
    }
    setIsInstantReset(false);
    setTrackIndex((prev) => prev - 1);
  }, [trackIndex]);

  const goToSlide = (targetIndex: number) => {
    setIsInstantReset(false);
    setTrackIndex(targetIndex);
  };

  const handleTrackTransitionEnd = (e: React.TransitionEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    if (trackIndex === TOTAL_SLIDES) {
      setIsInstantReset(true);
      setTrackIndex(0);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsInstantReset(false);
        });
      });
    }
  };

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(goNext, 6500);
    return () => window.clearInterval(timer);
  }, [isPaused, goNext]);

  const handleHeroAddToCart = () => {
    addProductToCart(PAN_DE_JAMON, selectedPanTier);
    setHeroJustAdded(true);
    window.setTimeout(() => setHeroJustAdded(false), 1800);
  };

  const slideTransitionStyle = (indexOffset: number): React.CSSProperties => ({
    transform: `translateY(-${indexOffset * 100}%)`,
    transitionProperty: 'transform',
    transitionDuration: isInstantReset ? '0ms' : '1350ms',
    transitionTimingFunction: 'cubic-bezier(0.25, 1, 0.35, 1)',
  });

  return (
    <section
      id="inicio"
      className="relative overflow-hidden bg-gradient-to-b from-[#961e24] via-[#8f1d22] to-[#6e1317] text-[#ebebeb]"
    >
      {/* Brillo radial cálido decorativo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(212,163,89,0.16),transparent_58%)]"
      />

      {/* Textura sutil tipo marca de agua (copos, estrellas y hojas de navidad) */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.17] [mask-image:radial-gradient(ellipse_at_50%_50%,black_65%,rgba(0,0,0,0.45)_100%)]"
      >
        <defs>
          <pattern
            id="alexpan-christmas-watermark"
            width="240"
            height="240"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-12)"
          >
            {/* Copo de nieve fino principal */}
            <g transform="translate(56 58)" stroke="#ebebeb" strokeWidth="1.4" strokeLinecap="round" fill="none">
              <path d="M0-16V16 M-13.8-8L13.8 8 M-13.8 8L13.8-8" />
              <path d="M-3-12L0-9L3-12 M-3 12L0 9L3 12" />
              <path d="M9-9L8-5L12-4 M-9 9L-8 5L-12 4" />
              <path d="M-9-9L-8-5L-12-4 M9 9L8 5L12 4" />
            </g>

            {/* Ramita de muérdago / hojas navideñas minimalistas */}
            <g transform="translate(174 70)" stroke="#d4a359" strokeWidth="1.4" strokeLinecap="round" fill="none">
              <path d="M-16 6 C-12-6, -2-8, 2-1 C-3 5, -10 8, -16 6 Z" />
              <path d="M16 4 C11-7, 2-8, -1-1 C4 5, 11 7, 16 4 Z" />
              <path d="M-10 3 L0-1 M10 2 L0-1" />
              <circle cx="0" cy="5" r="2.2" />
              <circle cx="-4.2" cy="8.5" r="2" />
              <circle cx="4.2" cy="8.5" r="2" />
            </g>

            {/* Destello estelar navideño */}
            <g transform="translate(124 148)" stroke="#ebebeb" strokeWidth="1.25" strokeLinecap="round" fill="none">
              <path d="M0-10 Q1-1 10 0 Q1 1 0 10 Q-1 1 -10 0 Q-1-1 0-10 Z" />
            </g>

            {/* Copo pequeño secundario */}
            <g transform="translate(192 188)" stroke="#ebebeb" strokeWidth="1.25" strokeLinecap="round" fill="none">
              <path d="M0-10V10 M-8.6-5L8.6 5 M-8.6 5L8.6-5" />
              <circle cx="0" cy="0" r="2" />
            </g>

            {/* Hoja sutil inferior izquierda */}
            <g transform="translate(46 184) rotate(28)" stroke="#d4a359" strokeWidth="1.25" strokeLinecap="round" fill="none">
              <path d="M-12 0 C-6-7, 6-7, 12 0 C6 7, -6 7, -12 0 Z" />
              <path d="M-10 0 L10 0" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#alexpan-christmas-watermark)" />
      </svg>

      <div className="relative mx-auto flex min-h-[100svh] max-w-7xl flex-col justify-between px-5 pb-6 pt-5 sm:px-8 lg:px-12 lg:pb-8 lg:pt-6">
        <header className="animate-reveal relative z-30 flex items-center justify-between gap-4">
          <a
            href="#inicio"
            className="group inline-flex items-center gap-2.5 text-[#ebebeb] transition-opacity hover:opacity-90"
          >
            <span className="flex items-center justify-center rounded-3xl drop-shadow-2xl  drop-shadow-christmas-red-deep">
              <img src={isotipoLogo.src} alt="Logo Alex Pan" className="h-20 w-20 object-contain md:hidden" />
              <img src={logo.src} alt="Logo Alex Pan" className=" h-26 w-36 hidden md:block" />
            </span>
          </a>

          {/* Nav Desktop */}
          <nav className="hidden items-center gap-7 text-sm font-medium text-[#ebebeb]/90 md:flex">
            <a href="#menu" className="transition-colors hover:text-[#d4a359]">
              Menú y Precios
            </a>
            <a href="#tradicion" className="transition-colors hover:text-[#d4a359]">
              Tradición
            </a>
            <a href="#galeria" className="transition-colors hover:text-[#d4a359]">
              Galería
            </a>
            <a href="#contacto" className="transition-colors hover:text-[#d4a359]">
              Contacto
            </a>
            <a
              href="#menu"
              className="rounded-full bg-[#1b3b2b]/80 px-4 py-2 text-xs font-semibold tracking-wide text-[#ebebeb] uppercase transition-all hover:-translate-y-0.5 hover:bg-[#12291d]"
            >
              {BAKERY_CONFIG.ctaHeadline}
            </a>
          </nav>

          {/* Hamburger Mobile */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#ebebeb]/25 text-[#ebebeb] transition-colors hover:bg-[#ebebeb]/10 md:hidden"
          >
            {mobileMenuOpen ? (
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 6l12 12M6 18L18 6" strokeLinecap="round" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              </svg>
            )}
          </button>
        </header>

        {/* Menú desplegable móvil */}
        {mobileMenuOpen && (
          <div className="relative -left-5 z-30 w-screen mt-3 border border-[#ebebeb]/20 bg-[#6e1317]/95 p-4 backdrop-blur-md md:hidden">
            <nav className="flex flex-col gap-3 text-sm font-medium">
              <a href="#menu" onClick={() => setMobileMenuOpen(false)} className="py-1 hover:text-[#d4a359]">
                Menú y Precios
              </a>
              <a href="#tradicion" onClick={() => setMobileMenuOpen(false)} className="py-1 hover:text-[#d4a359]">
                Tradición que se saborea
              </a>
              <a href="#galeria" onClick={() => setMobileMenuOpen(false)} className="py-1 hover:text-[#d4a359]">
                Galería Navideña
              </a>
              <a href="#contacto" onClick={() => setMobileMenuOpen(false)} className="py-1 hover:text-[#d4a359]">
                Contacto y Entregas
              </a>
              <div className="mt-1 border-t border-[#ebebeb]/15 pt-3 text-xs text-[#ebebeb]/80">
                <p>{BAKERY_CONFIG.locationTag}</p>
                <div className="mt-2 flex gap-2">
                  {BAKERY_CONFIG.phones.map((phone) => (
                    <a
                      key={phone.e164}
                      href={buildGeneralWhatsAppUrl(undefined, phone.e164)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={phone.label}
                      title={phone.label}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#1b3b2b] px-3 py-1.5 font-semibold text-[#ebebeb] hover:bg-[#12291d]"
                    >
                      <WhatsAppIcon />
                      <span>{phone.label.replace(/^WhatsApp\s*/, '')}</span>
                    </a>
                  ))}
                </div>
              </div>
            </nav>
          </div>
        )}

        {/* ÁREA PRINCIPAL CENTRADA VERTICALMENTE */}
        <div className="relative flex flex-1 flex-col items-center justify-center py-5 lg:py-4 mt-2 lg:mt-0">
          {/* Headline arriba-izquierda en desktop (sin empujar el círculo hacia abajo) */}
          <div className="animate-reveal-delay-1 z-20 mb-6 text-center lg:absolute lg:top-6 lg:left-0 lg:mb-0 lg:max-w-[295px] lg:text-left xl:max-w-[345px]">
            <p className="mb-2 inline-flex items-center gap-2 rounded-br-lg rounded-tl-lg bg-[#6e1317]/65 px-3 py-1 text-[10px] font-semibold tracking-widest text-[#d4a359] uppercase sm:text-[11px]">
              <span>{BAKERY_CONFIG.qualityBadge}</span>
              <span aria-hidden="true">•</span>
              <span>{BAKERY_CONFIG.motto}</span>
            </p>
            <h1 className="font-serif text-[2.25rem] leading-[1.03] font-bold tracking-tight text-[#ebebeb] sm:text-5xl lg:text-[3.1rem] xl:text-[3.55rem]">
              {BAKERY_CONFIG.heroHeadline}
            </h1>
            <p className="mx-auto mt-2.5 max-w-md text-xs leading-relaxed text-[#ebebeb]/85 sm:text-sm lg:mx-0">
              {BAKERY_CONFIG.heroSubheadline}
            </p>

          </div>

          {/* Info ubicación & teléfonos arriba-derecha en desktop */}
          <div className="animate-reveal-delay-1 z-20 hidden text-right text-sm text-[#ebebeb]/85 lg:absolute lg:top-6 lg:right-0 lg:block">
            <p className="font-semibold text-[#ebebeb]">{BAKERY_CONFIG.locationTag}</p>
            <div className="mt-2 flex justify-end gap-2">
              {BAKERY_CONFIG.phones.map((phone) => (
                <a
                  key={phone.e164}
                  href={buildGeneralWhatsAppUrl(undefined, phone.e164)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={phone.label}
                  title={phone.label}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#1b3b2b] px-3 py-1.5 text-xs font-semibold text-[#ebebeb] transition-colors hover:bg-[#12291d]"
                >
                  <WhatsAppIcon />
                  <span>{phone.label.replace(/^WhatsApp\s*/, '')}</span>
                </a>
              ))}
            </div>
            <p className="mt-1 text-xs text-[#ebebeb]/75">{BAKERY_CONFIG.traditionTagline}</p>
          </div>

          {/* ZONA CENTRAL: CÍRCULO PROTAGONISTA CENTRADO VERTICALMENTE + 2 SATÉLITES */}
          <div
            className="animate-reveal-delay-2 relative z-10 flex items-center justify-center"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            {/* Satélite Izquierdo (Desktop · más abajo como en la referencia) */}
            <div className="mr-5 hidden shrink-0 translate-y-16 lg:block xl:mr-14 xl:translate-y-20">
              <button
                type="button"
                onClick={goPrev}
                aria-label={`Ver producto anterior: ${HERO_SLIDES[prevIndex].title}`}
                className="animate-float-gentle group relative h-28 w-28 cursor-pointer overflow-hidden rounded-full border-2 border-[#ebebeb]/30 bg-[#6e1317] shadow-xl transition-transform duration-300 hover:scale-105 xl:h-32 xl:w-32"
              >
                <div className="flex h-full w-full flex-col" style={slideTransitionStyle(trackIndex)}>
                  {EXTENDED_SATELLITE_SLIDES.map((slide, idx) => (
                    <div key={`prev-${slide.id}-${idx}`} className="h-full w-full shrink-0">
                      <img
                        src={slide.image}
                        alt={slide.imageAlt}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    </div>
                  ))}
                </div>
              </button>
            </div>

            {/* Contenedor del Círculo Principal + Dots + Flechas */}
            <div className="relative flex items-center justify-center">
              {/* Puntos verticales de paginación a la izquierda */}
              <div
                className="mr-3 flex flex-col items-center gap-2 rounded-full bg-[#6e1317]/65 px-1.5 py-2.5 backdrop-blur-sm sm:mr-5"
                role="tablist"
                aria-label="Indicadores de productos"
              >
                {HERO_SLIDES.map((slide, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Mostrar ${slide.title}`}
                      onClick={() => goToSlide(idx)}
                      className={`cursor-pointer rounded-full transition-all duration-500 ${
                        isActive
                          ? 'h-6 w-2.5 bg-[#d4a359]'
                          : 'h-2.5 w-2.5 bg-[#ebebeb]/45 hover:bg-[#ebebeb]/80'
                      }`}
                    />
                  );
                })}
              </div>

              {/* Marco Circular Central con Slide Suave de Abajo hacia Arriba */}
              <div className="relative">
                <div className="relative h-[265px] w-[265px] overflow-hidden rounded-full border-4 border-[#ebebeb]/25 bg-[#4e1013] shadow-[0_24px_70px_rgba(0,0,0,0.45)] sm:h-[340px] sm:w-[340px] lg:h-[375px] lg:w-[375px] xl:h-[420px] xl:w-[420px]">
                  <div
                    className="flex h-full w-full flex-col"
                    style={slideTransitionStyle(trackIndex)}
                    onTransitionEnd={handleTrackTransitionEnd}
                  >
                    {EXTENDED_MAIN_SLIDES.map((slide, idx) => (
                      <div key={`${slide.id}-${idx}`} className="relative h-full w-full shrink-0">
                        <img
                          src={slide.image}
                          alt={slide.imageAlt}
                          className="h-full w-full object-cover"
                        />
                        {/* Etiqueta inferior sutil sobre el slide */}
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#120605]/90 via-[#120605]/50 to-transparent px-6 pb-5 pt-10 text-center">
                          <span className="inline-block rounded-full bg-[#1b3b2b]/90 px-3 py-0.5 text-[10px] font-semibold tracking-wider text-[#d4a359] uppercase">
                            {slide.accentLabel}
                          </span>
                          <p className="mt-1 font-serif text-lg font-semibold text-[#ebebeb] sm:text-xl">
                            {slide.title}
                          </p>
                          <p className="text-[11px] font-medium text-[#ebebeb]/85">{slide.priceBadge}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Botón Anterior (<) abajo-izquierda del círculo */}
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Slide anterior"
                  className="absolute -bottom-2 left-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#ebebeb]/30 bg-[#1b3b2b] text-[#ebebeb] shadow-lg transition-all duration-200 hover:scale-110 hover:bg-[#12291d] sm:left-6 sm:h-10 sm:w-10"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>

                {/* Botón Siguiente (>) abajo-derecha del círculo */}
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Siguiente slide"
                  className="absolute right-3 -bottom-2 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#ebebeb]/30 bg-[#1b3b2b] text-[#ebebeb] shadow-lg transition-all duration-200 hover:scale-110 hover:bg-[#12291d] sm:right-6 sm:h-10 sm:w-10"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Satélite Derecho (Desktop · más arriba como en la referencia) */}
            <div className="ml-5 hidden shrink-0 -translate-y-14 lg:block xl:ml-14 xl:-translate-y-16">
              <button
                type="button"
                onClick={goNext}
                aria-label={`Ver siguiente producto: ${HERO_SLIDES[nextIndex].title}`}
                className="animate-float-reverse group relative h-28 w-28 cursor-pointer overflow-hidden rounded-full border-2 border-[#ebebeb]/30 bg-[#6e1317] shadow-xl transition-transform duration-300 hover:scale-105 xl:h-32 xl:w-32"
              >
                <div className="flex h-full w-full flex-col" style={slideTransitionStyle(trackIndex + 2)}>
                  {EXTENDED_SATELLITE_SLIDES.map((slide, idx) => (
                    <div key={`next-${slide.id}-${idx}`} className="h-full w-full shrink-0">
                      <img
                        src={slide.image}
                        alt={slide.imageAlt}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    </div>
                  ))}
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* BARRA INFERIOR DEL HERO */}
        <div className="relative z-20 flex flex-col items-center justify-between gap-4 border-t border-[#ebebeb]/15 pt-4 lg:flex-row lg:items-end">
          {/* Izquierda: Producto destacado Pan de Jamón con botón para el carrito */}
          <div className="w-full max-w-md">
            <div className="flex items-center gap-3 rounded-3xl border border-[#d4a359]/35 bg-[#6e1317]/60 p-3 shadow-lg backdrop-blur-sm">
              <img
                src={PAN_DE_JAMON.image}
                alt={PAN_DE_JAMON.imageAlt}
                className="h-16 w-16 shrink-0 rounded-2xl object-cover sm:h-18 sm:w-18"
              />
              <div className="min-w-0 flex-1">
                <p className="font-serif text-base leading-tight font-semibold text-[#ebebeb] sm:text-lg">
                  {PAN_DE_JAMON.name}
                </p>
                <p className="mt-0.5 text-[11px] text-[#ebebeb]/85 sm:text-xs">
                  Unidad ${PAN_DE_JAMON_UNIT.unitPrice.toFixed(2)} · Mayor ${(PAN_DE_JAMON.tiers[1]?.unitPrice ?? PAN_DE_JAMON_UNIT.unitPrice).toFixed(2)} desde 5U
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  {PAN_DE_JAMON.tiers.map((tier) => {
                    const isSelected = selectedPanTier.id === tier.id;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => setSelectedTierId(tier.id)}
                        aria-pressed={isSelected}
                        className={`cursor-pointer rounded-full px-2.5 py-1 text-[10px] font-semibold transition-colors ${
                          isSelected
                            ? 'bg-[#d4a359] text-[#1d1b18]'
                            : 'bg-[#ebebeb]/15 text-[#ebebeb] hover:bg-[#ebebeb]/25'
                        }`}
                      >
                        {tier.shortLabel}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleHeroAddToCart}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-[11px] font-bold tracking-wide uppercase shadow-sm transition-all duration-300 active:scale-[0.99] ${
                      heroJustAdded
                        ? 'bg-[#d4a359] text-[#1d1b18]'
                        : 'bg-[#1b3b2b] text-[#ebebeb] hover:bg-[#12291d]'
                    }`}
                  >
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
                      <path
                        d="M3 4h2l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.4a1.5 1.5 0 0 0 1.5-1.2L20.5 8H6.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <circle cx="10" cy="20" r="1.4" fill="currentColor" stroke="none" />
                      <circle cx="17" cy="20" r="1.4" fill="currentColor" stroke="none" />
                    </svg>
                    <span>
                      {heroJustAdded
                        ? 'Agregado al carrito'
                        : selectedPanTier.minQuantity > 1
                          ? `Agregar ${selectedPanTier.minQuantity} al carrito`
                          : 'Agregar al carrito'}
                    </span>
                  </button>
                  <a
                    href="#menu"
                    className="text-[11px] font-semibold text-[#ebebeb]/85 underline underline-offset-2 transition-colors hover:text-[#d4a359] sm:text-xs"
                  >
                    Ver menú
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Derecha: Píldora Verde Pino "DESDE EL 20 DE DICIEMBRE"  */}
          <div className="flex flex-col items-center gap-1.5 lg:items-end">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-[#d4a359]/40 bg-[#1b3b2b] px-6 py-2.5 shadow-lg">
              <span className="font-serif text-base font-semibold tracking-wider text-[#ebebeb] uppercase sm:text-lg">
                {BAKERY_CONFIG.seasonAvailability}
              </span>
            </div>
            <div className="flex flex-wrap justify-center gap-2 lg:justify-end">
              {BAKERY_CONFIG.phones.map((phone) => (
                <a
                  key={phone.e164}
                  href={buildGeneralWhatsAppUrl(undefined, phone.e164)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={phone.label}
                  title={phone.label}
                  className="inline-flex items-center gap-2 rounded-full bg-[#1b3b2b] px-3 py-1.5 text-xs font-semibold text-[#ebebeb] transition-colors hover:bg-[#12291d]"
                >
                  <WhatsAppIcon />
                  <span>{phone.label.replace(/^WhatsApp\s*/, '')}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
