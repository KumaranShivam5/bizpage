export interface BusinessRecord {
  id: string;
  name: string;
  slug: string;
  category: string;
  locality: string;
  tagline: string;
  description: string;
  whatsappNumber: string;
  phoneNumber: string;
  address: string;
  openingHours: string;
  googleMapsUrl: string;
  googleSheetId: string;
  sheetTabName: string;
  layoutId: number;
  fontId: number;
  themeId: number;
  heroImageUrl: string;
  logoUrl: string;
  offerBannerUrl: string;
  offerHeadline: string;
  hasActiveOffer: boolean;
  isPublished: boolean;
  ownerUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
  isDemo?: boolean;
}

export interface ProductItem {
  item_id: string;
  businessId?: string;
  title: string;
  description: string;
  priceDisplay: string;
  priceNumeric: number;
  currency: 'INR';
  imageUrl: string;
  category: string;
  inStock: boolean;
  sourceRow?: number;
  variantOptions?: string[];
}

export interface CartLineItem {
  item: ProductItem;
  quantity: number;
  selectedVariant?: string;
}

export interface CatalogActionConfig {
  mode: 'whatsapp-inquiry' | 'cart-ready';
  label: string;
  onAction: (item: ProductItem) => void;
}

export interface SheetInfoRow {
  title: string;
  description: string;
  imageUrl: string;
  sourceRow?: number;
}

export interface SheetOfferRow {
  title: string;
  description: string;
  imageUrl: string;
  sourceRow?: number;
}

export interface SheetFetchResponse {
  ok: boolean;
  error?: string;
  sheetId: string;
  tabName: string | null;
  sourceUrl?: string;
  columnsFound: string[];
  missingColumns: string[];
  counts: {
    totalRows: number;
    info: number;
    products: number;
    offers: number;
  };
  warnings: string[];
  info: SheetInfoRow[];
  offers: SheetOfferRow[];
  products: ProductItem[];
}
