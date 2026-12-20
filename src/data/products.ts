import type { Product } from "../types/product";

/**
 * Catálogo de productos de Alex Pan.
 * Los precios son aproximados y se pueden ajustar.
 */
export const PRODUCTS: Product[] = [
  {
    id: "pan-jamon-tradicional",
    slug: "pan-de-jamon-tradicional",
    name: "Pan de Jamón Tradicional",
    category: "pan",
    categoryLabel: "Pan",
    badge: "Estrella de Navidad",
    displayPrice: "U: 7.5$",
    wholesaleNote: "M: 5$ a partir de 5U",
    description:
      "Masa suave dorada al horno rellena de abundante jamón ahumado, tocineta, aceitunas rellenas y pasas. Hecho con amor y jamón.",
    image: "/images/pan-de-jamon-1.jpeg",
    imageAlt: "Pan de Jamón Tradicional de Alex Pan",
    featured: true,
    tiers: [
      {
        id: "unidad",
        label: "Por unidad (1 a 4 panes)",
        shortLabel: "Por unidad",
        unitPrice: 7.5,
        minQuantity: 1,
        priceTag: "$7.50 c/u",
      },
      {
        id: "mayor",
        label: "Al mayor (5 o más unidades)",
        shortLabel: "Al mayor (5+)",
        unitPrice: 5.0,
        minQuantity: 5,
        priceTag: "$5.00 c/u",
      },
    ],
  },
  {
    id: "pan-guayaba",
    slug: "pan-de-guayaba",
    name: "Pan de Guayaba",
    category: "pan",
    categoryLabel: "Pan",
    displayPrice: "$1.20",
    description:
      "Pan dulce horneado con un relleno generoso de guayaba. Ideal para acompañar el café en la mesa navideña.",
    image: "/images/pan-de-guayaba-4.jpeg",
    imageAlt: "Pan de Guayaba de Alex Pan",
    featured: true,
    tiers: [
      {
        id: "estandar",
        label: "Unidad",
        shortLabel: "$1.20",
        unitPrice: 1.2,
        minQuantity: 1,
        priceTag: "$1.20",
      },
    ],
  },
  {
    id: "pan-arequipe",
    slug: "pan-de-arequipe",
    name: "Pan de Arequipe",
    category: "pan",
    categoryLabel: "Pan",
    displayPrice: "$1.20",
    description:
      "Pan esponjoso relleno de arequipe cremoso. Un dulce clásico para compartir en Navidad.",
    image: "/images/pan-de-arequipe-1.jpeg",
    imageAlt: "Pan de Arequipe de Alex Pan",
    tiers: [
      {
        id: "estandar",
        label: "Unidad",
        shortLabel: "$1.20",
        unitPrice: 1.2,
        minQuantity: 1,
        priceTag: "$1.20",
      },
    ],
  },
  {
    id: "pizza-grande",
    slug: "pizza-grande",
    name: "Pizza grande",
    category: "pasapalos",
    categoryLabel: "Pasapalos",
    displayPrice: "$20.00",
    description:
      "Pizza grande casera al horno con queso, jamón y vegetales frescos. Perfecta para reuniones y compartir.",
    image: "/images/pizza-1.jpeg",
    imageAlt: "Pizza grande casera de Alex Pan",
    tiers: [
      {
        id: "estandar",
        label: "Bandeja grande",
        shortLabel: "$20.00",
        unitPrice: 20.0,
        minQuantity: 1,
        priceTag: "$20.00",
      },
    ],
  },
  {
    id: "pizza-pequena",
    slug: "pizza-pequena",
    name: "Pizza pequeña",
    category: "pasapalos",
    categoryLabel: "Pasapalos",
    displayPrice: "$4.00",
    description:
      "Pizza pequeña casera al horno con queso, jamón y vegetales frescos.",
    image: "/images/pizza-2.jpeg",
    imageAlt: "Pizza casera de Alex Pan",
    tiers: [
      {
        id: "estandar",
        label: "Bandeja pequeña",
        shortLabel: "$4.00",
        unitPrice: 4.0,
        minQuantity: 1,
        priceTag: "$4.00",
      },
    ],
  },
  {
    id: "torta-pina",
    slug: "torta-de-pina",
    name: "Torta de Piña",
    category: "dulces",
    categoryLabel: "Dulces",
    displayPrice: "$2.00",
    description:
      "Torta húmeda con piña y baño de caramelo dorado. Un clásico dulce de la temporada.",
    image: "/images/torta-de-pina-2.jpeg",
    imageAlt: "Torta de Piña de Alex Pan",
    tiers: [
      {
        id: "estandar",
        label: "Unidad",
        shortLabel: "$2.00",
        unitPrice: 2.0,
        minQuantity: 1,
        priceTag: "$2.00",
      },
    ],
  },
  {
    id: "tequenos",
    slug: "tequenos",
    name: "Tequeños",
    category: "pasapalos",
    categoryLabel: "Pasapalos",
    displayPrice: "$4.00",
    description:
      "Tequeños artesanales de masa suave y relleno de queso. Listos para freír o hornear.",
    image: "/images/tequenos-6.jpeg",
    imageAlt: "Tequeños artesanales de Alex Pan",
    tiers: [
      {
        id: "estandar",
        label: "Bandeja",
        shortLabel: "$4.00",
        unitPrice: 4.0,
        minQuantity: 1,
        priceTag: "$4.00",
      },
    ],
  },
  {
    id: "golfeados",
    slug: "golfeados",
    name: "Golfeados (bandeja de 30U)",
    category: "dulces",
    categoryLabel: "Dulces",
    displayPrice: "$20.00",
    description:
      "Golfeados esponjosos con melado de papelón y queso rallado. Recién horneados (Bandeja de 30U).",
    image: "/images/golfeados-8.jpeg",
    imageAlt: "Golfeados de Alex Pan",
    tiers: [
      {
        id: "estandar",
        label: "Unidad",
        shortLabel: "$20.00",
        unitPrice: 20.0,
        minQuantity: 1,
        priceTag: "$20.00",
      },
    ],
  },
  {
    id: "galletas-pasta-seca",
    slug: "galletas-pasta-seca",
    name: "Galletas Pasta Seca",
    category: "dulces",
    categoryLabel: "Dulces",
    displayPrice: "$5.00",
    description:
      "Galletas de pasta seca hechas en casa, decoradas con azúcar de colores. Ideal para la merienda.",
    image: "/images/galletas-pasta-seca-2.jpeg",
    imageAlt: "Galletas de pasta seca de Alex Pan",
    tiers: [
      {
        id: "estandar",
        label: "Paquete",
        shortLabel: "$5.00",
        unitPrice: 5.0,
        minQuantity: 1,
        priceTag: "$5.00",
      },
    ],
  },
  {
    id: "pan-sobado",
    slug: "pan-sobado",
    name: "Pan Sobado",
    category: "pan",
    categoryLabel: "Pan",
    displayPrice: "$1.20 - (3U)",
    description:
      "Pan sobado tradicional, crujiente por fuera y suave por dentro. Recién salido del horno (Paquete 3 unidades).",
    image: "/images/pan-sobado-4.jpeg",
    imageAlt: "Pan Sobado de Alex Pan",
    tiers: [
      {
        id: "estandar",
        label: "unidad",
        shortLabel: "$1.20",
        unitPrice: 1.2,
        minQuantity: 1,
        priceTag: "$1.20 c/u",
      },
    ],
  },
  {
    id: "panes-hamburguesa",
    slug: "panes-de-hamburguesa",
    name: "Panes de Hamburguesa",
    category: "pan",
    categoryLabel: "Pan",
    displayPrice: "$2.50",
    description:
      "Panes de hamburguesa suaves con ajonjolí. Horneados al momento para tu negocio o reunión.",
    image: "/images/panes-de-hamburgesa-3.jpeg",
    imageAlt: "Panes de Hamburguesa de Alex Pan",
    tiers: [
      {
        id: "estandar",
        label: "Paquete",
        shortLabel: "$2.50",
        unitPrice: 2.5,
        minQuantity: 1,
        priceTag: "$2.50",
      },
    ],
  },
  {
    id: "panes-perro",
    slug: "panes-de-perro",
    name: "Panes de Perro",
    category: "pan",
    categoryLabel: "Pan",
    displayPrice: "$2.50",
    description:
      "Panes de perro esponjosos con ajonjolí, ideales para perros calientes y fiestas.",
    image: "/images/panes-de-perro-1.jpeg",
    imageAlt: "Panes de Perro de Alex Pan",
    tiers: [
      {
        id: "estandar",
        label: "Paquete",
        shortLabel: "$2.50",
        unitPrice: 2.5,
        minQuantity: 1,
        priceTag: "$2.50",
      },
    ],
  },
];
