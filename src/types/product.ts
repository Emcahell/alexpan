export type ProductCategory = 'all' | 'pan' | 'pasapalos' | 'dulces';

export interface ProductTier {
  id: string;
  label: string;
  shortLabel: string;
  unitPrice: number;
  minQuantity: number;
  priceTag: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: Exclude<ProductCategory, 'all'>;
  categoryLabel: string;
  description: string;
  image: string;
  imageAlt: string;
  badge?: string;
  displayPrice: string;
  wholesaleNote?: string;
  tiers: ProductTier[];
  featured?: boolean;
}

export interface HeroSlide {
  id: string;
  title: string;
  subtitle: string;
  priceBadge: string;
  image: string;
  imageAlt: string;
  accentLabel: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  image: string;
  imageAlt: string;
  aspect: 'tall' | 'wide' | 'square';
}
