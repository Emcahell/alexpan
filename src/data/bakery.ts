export interface ContactPhone {
  display: string;
  e164: string;
  label: string;
}

export const BAKERY_CONFIG = {
  brandName: "Alex Pan",
  heroHeadline: "Tu navidad empieza con Alex Pan",
  heroSubheadline:
    "Tradición que se saborea en cada rebanada. Pan de Jamón artesanal y dulces navideños 100% calidad, hechos con amor y jamón.",
  seasonAvailability: "Desde el 20 de diciembre",
  locationTag: "Pedidos en San Felipe - Entregas locales",
  // Dirección exacta del local para el mensaje de "pedido listo". Si está vacía, se usa un texto genérico.
  pickupAddress: "San Felipe, Urb. Prados del Norte, Av. 3 con calle 1 y 2",
  ctaHeadline: "HAZ TU PEDIDO!",
  qualityBadge: "100% calidad",
  motto: "Hecho con amor y jamón",
  traditionTagline: "Tradición que se saborea",
  pricingSummary: {
    unit: "U: 7.5$",
    wholesale: "M: 5$ a partir de 5U",
  },
  phones: [
    {
      display: "0412-1698315",
      e164: "584121698315",
      label: "WhatsApp Alternativo",
    },
    {
      display: "0416-1372469",
      e164: "584161372469",
      label: "WhatsApp Principal",
    },
  ] satisfies ContactPhone[],
} as const;
