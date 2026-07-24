// ============================================================
// PRODUCT
// ============================================================

export interface Product {
  XID: number;
  client_id: number;
  sku: string;
  name: string;
  description: string | null;
  category_main: string;
  category_sub: string | null;
  tags: string[];
  physical_stock: number;
  reserved_stock: number;
  unit: string;
  purchase_price: number;
  sale_price: number;
  discount_price: number | null;
  image_path: string | null;
  gallery: string[];
  is_featured?: boolean; // custom, not in DB yet
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export type ProductFormData = Omit<Product, 'XID' | 'created_at' | 'updated_at' | 'deleted_at'>;

// ============================================================
// CAROUSEL
// ============================================================

export type CarouselSelectionType = 'category' | 'custom';

export interface CarouselFilterValue {
  main?: string;
  sub?: string;
  product_ids?: number[];
}

export interface Carousel {
  XID: number;
  client_id: number;
  title: string;
  subtitle: string | null;
  selection_type: CarouselSelectionType;
  filter_value: CarouselFilterValue;
  auto_update: boolean;
  is_active: boolean;
  display_order: number;
  created_by: number | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export type CarouselFormData = Omit<Carousel, 'XID' | 'client_id' | 'created_at' | 'updated_at' | 'deleted_at' | 'display_order'>;

// ============================================================
// BANNER
// ============================================================

export interface Banner {
  XID: number;
  client_id: number;
  title: string | null;
  subtitle: string | null;
  description: string | null;
  image_url: string | null;
  image_alt: string | null;
  cta_text: string | null;
  cta_link: string | null;
  cta_secondary_text: string | null;
  cta_secondary_link: string | null;
  badge_text: string | null;
  bg_color: string | null;
  text_color: string | null;
  overlay_opacity: number;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export type BannerFormData = Omit<Banner, 'XID' | 'client_id' | 'created_at' | 'updated_at' | 'deleted_at' | 'display_order'>;

// ============================================================
// PINNED STRIP
// ============================================================

export interface PinnedStrip {
  XID: number;
  client_id: number;
  content: string;
  link: string | null;
  link_text: string | null;
  bg_color: string;
  text_color: string;
  height_vh: number;
  is_closable: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export type PinnedStripFormData = Omit<PinnedStrip, 'XID' | 'client_id' | 'created_at' | 'updated_at' | 'deleted_at'>;

// ============================================================
// SHOP SETTINGS
// ============================================================

export interface ShopSettings {
  currency: string;
  shipping_cost: number;
  free_shipping_threshold: number;
  tax_rate: number;
  payment_methods: string[]; // e.g., ['cod', 'card', 'transfer']
  shipping_zones: string[]; // e.g., ['tehran', 'mashhad']
}

// ============================================================
// API RESPONSES
// ============================================================

export interface ApiResponse<T> {
  status: 'success' | 'error';
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  status: 'success';
  data: {
    items: T[];
    pagination: {
      totalRows: number;
      totalPages: number;
      currentPage: number;
      perPage: number;
    };
  };
}