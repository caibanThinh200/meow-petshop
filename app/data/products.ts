import { cacheLife } from "next/cache";
import { supabase } from "@/lib/supabase";
import { DISCOUNT_PERCENT, SIZE_ORDER, type Product, type Variant } from "./types";

export type { Product, Variant } from "./types";
export { SIZE_ORDER, sizeRows, formatVND, type SizeRow } from "./types";

interface RawVariant {
  tiktok_sku_id: string | null;
  style: string | null;
  size: string | null;
  weight_range: string | null;
  price: number;
  old_price: number | null;
  is_combo: boolean;
  weight_g: number | null;
  position: number | null;
}

interface RawProduct {
  slug: string;
  name: string;
  category: string | null;
  description_html: string | null;
  featured: boolean;
  rating: number | string | null;
  reviews: number | null;
  tiktok_product_id: string | null;
  tiktok_url: string | null;
  product_variants: RawVariant[] | null;
  product_images: { url: string; position: number | null }[] | null;
}

const DEFAULT_TIKTOK_URL = "https://www.tiktok.com/@meowpetshop193";

function resolveTiktokUrl(r: RawProduct): string {
  const url = r.tiktok_url?.trim();
  if (url) return url;
  const productId = r.tiktok_product_id?.trim();
  if (productId) return `https://www.tiktok.com/view/product/${productId}`;
  return DEFAULT_TIKTOK_URL;
}

function mapProduct(r: RawProduct): Product {
  const variants: Variant[] = [...(r.product_variants ?? [])]
    .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
    .map((v) => {
      const originalPrice = v.price;
      const discountedPrice = Math.round(originalPrice * (1 - DISCOUNT_PERCENT / 100));
      return {
        skuId: v.tiktok_sku_id,
        style: v.style,
        size: v.size,
        weightRange: v.weight_range,
        price: discountedPrice,
        oldPrice: originalPrice,
        isCombo: v.is_combo,
        weightG: v.weight_g,
      };
    });
  const images = [...(r.product_images ?? [])]
    .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
    .map((i) => i.url);
  const prices = variants.map((v) => v.price);
  const oldPrices = variants.map((v) => v.oldPrice).filter((p): p is number => p != null);
  const styles = [...new Set(variants.map((v) => v.style).filter((s): s is string => !!s))];
  const sizes = [...new Set(variants.map((v) => v.size).filter((s): s is string => !!s))].sort(
    (a, b) => SIZE_ORDER.indexOf(a) - SIZE_ORDER.indexOf(b),
  );
  return {
    slug: r.slug,
    name: r.name,
    category: r.category ?? "",
    descriptionHtml: r.description_html ?? "",
    featured: r.featured,
    rating: r.rating == null ? null : Number(r.rating),
    reviews: r.reviews,
    tiktokUrl: resolveTiktokUrl(r),
    images,
    src: images[0] ?? "/images/hero-cat.jpg",
    minPrice: prices.length ? Math.min(...prices) : 0,
    maxPrice: prices.length ? Math.max(...prices) : 0,
    minOldPrice: oldPrices.length ? Math.min(...oldPrices) : null,
    styles,
    sizes,
    variants,
  };
}

export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  const { data, error } = await supabase
    .from("products")
    .select(
      "slug,name,category,description_html,featured,rating,reviews,tiktok_product_id,tiktok_url,created_at,product_variants(tiktok_sku_id,style,size,weight_range,price,old_price,is_combo,weight_g,position),product_images(url,position)",
    )
    .eq("status", "active")
    .order("featured", { ascending: false })
    .order("created_at", { ascending: true });
  if (error) throw new Error(`Supabase getProducts failed: ${error.message}`);
  return (data as unknown as RawProduct[]).map(mapProduct);
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  "use cache";
  cacheLife("hours");
  const all = await getProducts();
  return all.find((p) => p.slug === slug);
}
