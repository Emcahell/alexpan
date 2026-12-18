import type { HeroSlide } from '../types/product';

/**
 * Slides del círculo protagonista del Hero.
 */
export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-pan-clasico',
    title: 'Pan de Jamón Clásico',
    subtitle: 'Masa suave, jamón ahumado, tocineta, aceitunas y pasas.',
    priceBadge: '7.5$',
    image: '/images/pan-de-jamon-1.jpeg',
    imageAlt: 'Pan de Jamón artesanal recién horneado de Alex Pan',
    accentLabel: 'Receta de casa',
  },
  {
    id: 'slide-torta',
    title: 'Torta de Piña',
    subtitle: 'Torta de piña, dulce y sabrosa.',
    priceBadge: '2$',
    image: '/images/torta-de-pina-2.jpeg',
    imageAlt: 'Torta de piña artesanal recién horneada de Alex Pan',
    accentLabel: 'Sabores tradicionales',
  },
  {
    id: 'slide-golfeados',
    title: 'Golfeados',
    subtitle: 'Golfeados recién horneados, rellenos de papelón y queso.',
    priceBadge: '20$',
    image: '/images/golfeados-1.jpeg',
    imageAlt: 'Golfeados',
    accentLabel: 'Bandeja 30U',
  },
  {
    id: 'slide-dulces-navidad',
    title: 'Galletas',
    subtitle: 'Galletas de pasta seca.',
    priceBadge: 'Desde el 20 de dic.',
    image: '/images/galletas-pasta-seca-1.jpeg',
    imageAlt: 'Galletas de pasta seca.',
    accentLabel: 'Pasta seca',
  },
];
