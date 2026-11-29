import AsyncStorage from "@react-native-async-storage/async-storage";

export const STORE_API = "https://mahdisperfume.com/wp-json/wc/store/v1";
const CATALOG_CACHE_KEY = "mahdis.catalog.v1";

export type StoreImage = { id: number; src: string; thumbnail?: string; alt?: string; name?: string };
export type StoreTerm = { id: number; name: string; slug: string };
export type StoreAttribute = {
  id: number;
  name: string;
  taxonomy?: string | null;
  has_variations?: boolean;
  terms?: StoreTerm[];
};
export type StoreCategory = { id: number; name: string; slug: string; parent: number; count: number; permalink: string };
type StoreAttributeDefinition = { id: number; name: string; taxonomy?: string };
export type StoreProduct = {
  id: number;
  name: string;
  slug: string;
  permalink: string;
  sku?: string;
  type: string;
  short_description?: string;
  description?: string;
  on_sale?: boolean;
  prices: {
    price: string;
    regular_price: string;
    sale_price: string;
    price_range?: { min_amount: string; max_amount: string };
    currency_symbol?: string;
    currency_suffix?: string;
  };
  images: StoreImage[];
  categories: Array<{ id: number; name: string; slug: string; link: string }>;
  brands?: Array<{ id: number; name: string; slug: string }>;
  attributes?: StoreAttribute[];
  variations?: Array<{ id: number; attributes: Array<{ name: string; value: string }> }>;
  has_options?: boolean;
  is_purchasable?: boolean;
  is_in_stock?: boolean;
  average_rating?: string;
  review_count?: number;
};

export type ProductQuery = {
  page?: number;
  perPage?: number;
  search?: string;
  category?: number;
  attributes?: Array<{ attribute: string; termId: number }>;
  attributeRelation?: "and" | "or";
  minPrice?: number;
  maxPrice?: number;
  sku?: string;
  orderby?: "popularity" | "date" | "price" | "rating" | "title";
  order?: "asc" | "desc";
};

async function requestJson<T>(url: string): Promise<{ data: T; totalPages: number }> {
  const response = await fetch(url, { headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error(`فروشگاه پاسخ ${response.status} داد`);
  return {
    data: (await response.json()) as T,
    totalPages: Number(response.headers.get("X-WP-TotalPages") || 1),
  };
}

export async function getProducts(query: ProductQuery = {}): Promise<{ products: StoreProduct[]; totalPages: number }> {
  const params = new URLSearchParams();
  params.set("per_page", String(Math.min(query.perPage ?? 24, 100)));
  params.set("page", String(query.page ?? 1));
  params.set("orderby", query.orderby ?? "popularity");
  params.set("order", query.order ?? "desc");
  if (query.search?.trim()) params.set("search", query.search.trim());
  if (query.category) params.set("category", String(query.category));
  if (query.sku?.trim()) params.set("sku", query.sku.trim());
  query.attributes?.forEach((attribute, index) => {
    params.set(`attributes[${index}][attribute]`, attribute.attribute);
    params.set(`attributes[${index}][term_id]`, String(attribute.termId));
  });
  if (query.attributes && query.attributes.length > 1) params.set("attribute_relation", query.attributeRelation ?? "and");
  if (query.minPrice !== undefined) params.set("min_price", String(query.minPrice));
  if (query.maxPrice !== undefined) params.set("max_price", String(query.maxPrice));
  const { data, totalPages } = await requestJson<StoreProduct[]>(`${STORE_API}/products?${params.toString()}`);
  if ((query.page === undefined || query.page === 1) && !query.search?.trim() && !query.category && !query.attributes?.length && query.minPrice === undefined && query.maxPrice === undefined && !query.sku) {
    try {
      await AsyncStorage.setItem(CATALOG_CACHE_KEY, JSON.stringify({ savedAt: Date.now(), products: data }));
    } catch {
      // Cached data is an enhancement; a storage failure must not block the live catalog.
    }
  }
  return { products: data, totalPages };
}

export async function getProduct(id: number): Promise<StoreProduct> {
  const { data } = await requestJson<StoreProduct>(`${STORE_API}/products/${id}`);
  return data;
}

export async function getAllCategories(): Promise<StoreCategory[]> {
  const all: StoreCategory[] = [];
  let pages = 1;
  for (let page = 1; page <= pages && page <= 3; page += 1) {
    const { data, totalPages } = await requestJson<StoreCategory[]>(`${STORE_API}/products/categories?per_page=100&page=${page}&hide_empty=true`);
    all.push(...data);
    pages = totalPages;
  }
  return all.sort((a, b) => a.name.localeCompare(b.name, "fa"));
}

let attributeTermsPromise: Promise<Record<string, StoreTerm[]>> | null = null;

export async function getAttributeTermOptions(taxonomies: string[]): Promise<Record<string, StoreTerm[]>> {
  if (!attributeTermsPromise) {
    attributeTermsPromise = (async () => {
      const { data: attributes } = await requestJson<StoreAttributeDefinition[]>(`${STORE_API}/products/attributes?per_page=100`);
      const wanted = new Set(taxonomies);
      const relevant = attributes.filter((attribute) => attribute.taxonomy && wanted.has(attribute.taxonomy));
      const pairs = await Promise.all(relevant.map(async (attribute) => {
        const { data: terms } = await requestJson<StoreTerm[]>(`${STORE_API}/products/attributes/${attribute.id}/terms?per_page=100`);
        return [attribute.taxonomy as string, terms.sort((a, b) => a.name.localeCompare(b.name, "fa"))] as const;
      }));
      return Object.fromEntries(pairs);
    })().catch((error) => {
      attributeTermsPromise = null;
      throw error;
    });
  }
  const all = await attributeTermsPromise;
  return Object.fromEntries(taxonomies.map((taxonomy) => [taxonomy, all[taxonomy] ?? []]));
}

export async function getCategories(): Promise<StoreCategory[]> {
  const all = await getAllCategories();
  return all.filter((category) => category.parent === 0 && category.count > 0);
}

export async function getCachedProducts(): Promise<StoreProduct[]> {
  try {
    const raw = await AsyncStorage.getItem(CATALOG_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { products?: StoreProduct[] };
    return Array.isArray(parsed.products) ? parsed.products : [];
  } catch {
    return [];
  }
}

export function getAttribute(product: StoreProduct, match: string): string[] {
  const attribute = product.attributes?.find((item) => item.name.includes(match) || item.taxonomy?.includes(match));
  return attribute?.terms?.map((term) => term.name).filter(Boolean) ?? [];
}

export function cleanDescription(value?: string): string {
  return (value ?? "")
    .replace(/<br\s*\/?\s*>/gi, " ")
    .replace(/<\/(p|div|li|h[1-6])>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#8217;|&#039;|&apos;/gi, "'")
    .replace(/&#8211;|&ndash;/gi, "–")
    .replace(/\s+/g, " ")
    .trim();
}

export function priceRange(product: StoreProduct): { min: number; max: number } {
  const range = product.prices?.price_range;
  const base = Number(product.prices?.price || 0);
  return {
    min: Number(range?.min_amount || base),
    max: Number(range?.max_amount || base),
  };
}

export function formatToman(amount: number): string {
  return `${new Intl.NumberFormat("fa-IR").format(Math.round(amount))} تومان`;
}

export function priceLabel(product: StoreProduct): string {
  const { min, max } = priceRange(product);
  if (!min && !max) return "قیمت در سایت";
  return min === max ? formatToman(min) : `${formatToman(min)} تا ${formatToman(max)}`;
}
