export const DISCOUNT_PERCENT = 40;
export const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "2XL", "3XL", "4XL", "5XL", "6XL", "7XL", "8XL", "9XL"];

export interface SizeRow {
  size: string;
  weight: string;
  chest: string;
  neck: string;
  back: string;
}

export const sizeRows: SizeRow[] = [
  { size: "S", weight: "1 – 2.5 kg", chest: "30 – 36", neck: "20 – 24", back: "20 – 25" },
  { size: "M", weight: "2.5 – 4 kg", chest: "36 – 42", neck: "24 – 28", back: "25 – 30" },
  { size: "L", weight: "4 – 6 kg", chest: "42 – 50", neck: "28 – 33", back: "30 – 36" },
  { size: "XL", weight: "6 – 8 kg", chest: "50 – 58", neck: "33 – 38", back: "36 – 42" },
];

export interface Variant {
  skuId: string | null;
  style: string | null;
  size: string | null;
  weightRange: string | null;
  price: number;
  oldPrice: number | null;
  isCombo: boolean;
  weightG: number | null;
}

export interface Product {
  slug: string;
  name: string;
  category: string;
  descriptionHtml: string;
  featured: boolean;
  rating: number | null;
  reviews: number | null;
  tiktokUrl: string;
  images: string[];
  src: string;
  minPrice: number;
  maxPrice: number;
  minOldPrice: number | null;
  styles: string[];
  sizes: string[];
  variants: Variant[];
}

export function formatVND(n: number): string {
  return `${Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")}đ`;
}
