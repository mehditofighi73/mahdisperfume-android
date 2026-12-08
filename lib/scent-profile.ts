import type { StoreProduct } from "./store-api";
import type { FinderPreferences } from "./perfume-finder";

export type WeightedLabel = { label: string; weight: number };
export type ScentProfile = {
  moods: WeightedLabel[];
  seasons: WeightedLabel[];
  natures: WeightedLabel[];
  scentGroups: WeightedLabel[];
  brands: WeightedLabel[];
  budgets: WeightedLabel[];
  interactionCount: number;
  hasSignals: boolean;
};
export type PersonalRecommendation = { product: StoreProduct; score: number; reasons: string[] };

const MOOD_TERMS: Record<string, string[]> = {
  شیرین: ["شیرین", "وانیل", "کارامل", "شکلات", "گورماند", "مارشمالو", "عسل"],
  خنک: ["خنک", "تازه", "آبی", "دریایی", "مرکبات", "اسطوخودوس", "سبز", "fresh", "aquatic"],
  گلی: ["گلی", "گل", "یاس", "رز", "مریم", "شکوفه", "floral"],
  چوبی: ["چوبی", "چوب", "عود", "سدر", "صندل", "دودی", "woody"],
  مرکباتی: ["مرکبات", "ترنج", "لیمو", "پرتقال", "نارنگی", "گریپ‌فروت", "citrus"],
};

function add(map: Map<string, number>, label: string, weight: number) {
  const clean = label.trim();
  if (clean) map.set(clean, (map.get(clean) ?? 0) + weight);
}

function top(map: Map<string, number>, limit = 5): WeightedLabel[] {
  return [...map.entries()]
    .map(([label, weight]) => ({ label, weight }))
    .sort((a, b) => b.weight - a.weight || a.label.localeCompare(b.label, "fa"))
    .slice(0, limit);
}

function productTerms(product: StoreProduct, matches: (taxonomy: string, name: string) => boolean): string[] {
  return product.attributes?.filter((attribute) => matches((attribute.taxonomy ?? "").toLowerCase(), attribute.name.toLowerCase()))
    .flatMap((attribute) => (attribute.terms ?? []).map((term) => term.name).filter(Boolean)) ?? [];
}

function minimumPrice(product: StoreProduct): number {
  return Number(product.prices?.price_range?.min_amount || product.prices?.price || 0);
}

function budgetForPrice(price: number): string | null {
  if (!price) return null;
  if (price <= 1_000_000) return "زیر ۱ میلیون";
  if (price <= 3_000_000) return "۱ تا ۳ میلیون";
  return "بیش از ۳ میلیون";
}

export function buildScentProfile(
  favorites: StoreProduct[],
  compare: StoreProduct[],
  finderHistory: FinderPreferences[],
): ScentProfile {
  const moods = new Map<string, number>();
  const seasons = new Map<string, number>();
  const natures = new Map<string, number>();
  const scentGroups = new Map<string, number>();
  const brands = new Map<string, number>();
  const budgets = new Map<string, number>();

  for (const choice of finderHistory) {
    if (choice.mode === "gift") continue;
    add(moods, choice.mood, 2);
    if (choice.season && choice.season !== "همهٔ فصل‌ها") add(seasons, choice.season, 2);
    if (choice.budget && choice.budget !== "محدودیت ندارم") add(budgets, choice.budget, 1.5);
  }

  const interacted = new Map<number, { product: StoreProduct; weight: number }>();
  for (const product of favorites) interacted.set(product.id, { product, weight: 2 });
  for (const product of compare) {
    const previous = interacted.get(product.id);
    interacted.set(product.id, { product, weight: Math.max(previous?.weight ?? 0, 1) });
  }

  for (const { product, weight } of interacted.values()) {
    productTerms(product, (taxonomy, name) => taxonomy.includes("nature") || name.includes("طبع")).forEach((value) => add(natures, value, weight));
    productTerms(product, (taxonomy, name) => taxonomy.includes("season") || name.includes("فصل")).forEach((value) => add(seasons, value, weight));
    productTerms(product, (taxonomy, name) => taxonomy.includes("olfactory") || name.includes("بویایی")).forEach((value) => add(scentGroups, value, weight));
    productTerms(product, (taxonomy, name) => taxonomy.includes("brand") || name.includes("برند")).forEach((value) => add(brands, value, weight));
    (product.brands ?? []).forEach((brand) => add(brands, brand.name, weight));
    const priceBand = budgetForPrice(minimumPrice(product));
    if (priceBand) add(budgets, priceBand, weight * 0.5);
  }

  const profile = {
    moods: top(moods),
    seasons: top(seasons),
    natures: top(natures),
    scentGroups: top(scentGroups),
    brands: top(brands),
    budgets: top(budgets, 1),
    interactionCount: finderHistory.filter((choice) => choice.mode !== "gift").length + favorites.length + compare.length,
    hasSignals: false,
  };
  profile.hasSignals = Boolean(profile.moods.length || profile.seasons.length || profile.natures.length || profile.scentGroups.length || profile.brands.length);
  return profile;
}

function termsFor(product: StoreProduct, kind: "nature" | "season" | "group" | "brand"): string[] {
  if (kind === "brand") return [...(product.brands ?? []).map((brand) => brand.name), ...productTerms(product, (taxonomy, name) => taxonomy.includes("brand") || name.includes("برند"))];
  if (kind === "nature") return productTerms(product, (taxonomy, name) => taxonomy.includes("nature") || name.includes("طبع"));
  if (kind === "season") return productTerms(product, (taxonomy, name) => taxonomy.includes("season") || name.includes("فصل"));
  return productTerms(product, (taxonomy, name) => taxonomy.includes("olfactory") || name.includes("بویایی"));
}

function includesLabel(values: string[], label: string): boolean {
  const normalized = label.toLocaleLowerCase("fa-IR");
  return values.some((value) => value.toLocaleLowerCase("fa-IR").includes(normalized) || normalized.includes(value.toLocaleLowerCase("fa-IR")));
}

function withinBudget(product: StoreProduct, budget: string): boolean {
  const price = minimumPrice(product);
  if (!price) return false;
  if (budget === "زیر ۱ میلیون") return price <= 1_000_000;
  if (budget === "۱ تا ۳ میلیون") return price >= 1_000_000 && price <= 3_000_000;
  if (budget === "بیش از ۳ میلیون") return price > 3_000_000;
  return false;
}

export function recommendFromScentProfile(
  products: StoreProduct[],
  profile: ScentProfile,
  options: { onlyAvailable?: boolean; excludeIds?: number[] } = {},
): PersonalRecommendation[] {
  if (!profile.hasSignals) return [];
  const excluded = new Set(options.excludeIds ?? []);
  return products.flatMap((product) => {
    if (excluded.has(product.id) || (options.onlyAvailable && product.is_in_stock !== true)) return [];
    const reasons: string[] = [];
    let score = 0;
    const text = [product.name, product.short_description, product.description].filter(Boolean).join(" ").toLocaleLowerCase("fa-IR");

    for (const preference of profile.moods.slice(0, 2)) {
      const matched = (MOOD_TERMS[preference.label] ?? []).some((term) => text.includes(term.toLocaleLowerCase("fa-IR")));
      if (matched) { score += preference.weight * 1.5; reasons.push(`هم‌خوان با حال‌وهوای ${preference.label}`); }
    }
    for (const preference of profile.natures.slice(0, 2)) {
      if (includesLabel(termsFor(product, "nature"), preference.label)) { score += preference.weight; reasons.push(`طبع ${preference.label} در انتخاب‌های شما`); }
    }
    for (const preference of profile.scentGroups.slice(0, 2)) {
      if (includesLabel(termsFor(product, "group"), preference.label)) { score += preference.weight; reasons.push(`گروه بویایی ${preference.label} مطابق سلیقهٔ شما`); }
    }
    for (const preference of profile.seasons.slice(0, 2)) {
      const wanted = preference.label === "بهار و تابستان" ? ["بهار", "تابستان"] : preference.label === "پاییز و زمستان" ? ["پاییز", "زمستان"] : [preference.label];
      if (wanted.some((season) => includesLabel(termsFor(product, "season"), season))) { score += preference.weight; reasons.push(`مناسب ${preference.label}`); }
    }
    for (const preference of profile.brands.slice(0, 2)) {
      if (includesLabel(termsFor(product, "brand"), preference.label)) { score += preference.weight; reasons.push(`از برند ${preference.label} که ذخیره کرده‌اید`); }
    }
    const budget = profile.budgets[0]?.label;
    if (budget && withinBudget(product, budget)) { score += profile.budgets[0].weight; reasons.push(`در بازهٔ قیمت ${budget}`); }
    if (product.is_in_stock) score += 0.2;
    return reasons.length ? [{ product, score, reasons: [...new Set(reasons)].slice(0, 2) }] : [];
  }).sort((a, b) => b.score - a.score);
}
