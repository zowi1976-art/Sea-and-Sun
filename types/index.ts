export type Gender = "women" | "men" | "unisex";
export type StockStatus = "in_stock" | "low_stock" | "sold_out";
export type StaffRole = "owner" | "manager" | "editor";

export interface Category {
  id: string;
  name: string;
  slug: string;
  sort_order: number;
}

export interface Collection {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  is_gothic: boolean;
  hero_image_url: string | null;
  sort_order: number;
}

export interface Product {
  id: string;
  sku: string | null;
  name: string;
  slug: string;
  description: string | null;
  material: string | null;
  size: string | null;
  color: string | null;
  weight: number | null;
  gender: Gender;
  price: number;
  sale_price: number | null;
  quantity_available: number;
  stock_status: StockStatus;
  is_featured: boolean;
  is_best_seller: boolean;
  is_new_arrival: boolean;
  is_gothic: boolean;
  is_active: boolean;
  tags: string[];
  images: string[];
  view_count: number;
  click_count: number;
  favorite_count: number;
  purchase_click_count: number;
  source: "manual" | "excel_import";
  created_at: string;
  updated_at: string;
  // joined, optional
  categories?: Category[];
  collections?: Collection[];
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string | null;
  cta_label: string;
  cta_href: string;
  media_url: string | null;
  media_type: "image" | "video";
  badge_text: string | null;
  countdown_to: string | null;
  sort_order: number;
  is_active: boolean;
}

export interface Announcement {
  id: string;
  message: string;
  sort_order: number;
  is_active: boolean;
}

export interface StaffProfile {
  id: string;
  email: string;
  full_name: string | null;
  role: StaffRole;
}

/** Row shape expected in the uploaded Excel file. Column headers must
 * match these keys case-insensitively with spaces/underscores ignored
 * — see lib/excel/parseProductSheet.ts for the matching logic. */
export interface ExcelProductRow {
  sku: string;
  product_name: string;
  description?: string;
  category?: string; // comma-separated allowed
  collection?: string; // comma-separated allowed
  gender?: string;
  price: number;
  sale_price?: number;
  quantity_available: number;
  stock_status?: string;
  material?: string;
  size?: string;
  color?: string;
  weight?: number;
  product_tags?: string; // comma-separated
  product_images?: string; // comma-separated URLs or filenames
  featured_product?: boolean;
  best_seller?: boolean;
  new_arrival?: boolean;
  gothic_collection_flag?: boolean;
  active_status?: boolean;
}
