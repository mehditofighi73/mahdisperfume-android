import type { StoreProduct } from "./store-api";

export type FinderPreferences = { mood: string; season: string; budget: string };
export type PerfumeRecommendation = { product: StoreProduct; score: number; reasons: string[] };

const MOOD_TERMS: Record<string, string[]> = {
  شیرین: ["شیرین", "وانیل", "کارامل", "شکلات", "گورماند", "مارشمالو", "عسل"],
  خنک: ["خنک", "تازه", "آبی", "دریایی", "مرکبات", "اسطوخودوس", "سبز", "fresh", "aquatic"],
  گلی: ["گلی", "گل", "یاس", "رز", "مریم", "شکوفه", "floral"],
  چوبی: ["چوبی", "چوب", "عود", "سدر", "صندل", "دودی", "woody"],
  مرکباتی: ["مرکبات", "ترنج", "لیمو", "پرتقال", "نارنگی", "گریپ‌فروت", "citrus"],
};

function productText(product: StoreProduct): string {
  const descriptions = [product.short_description, product.description]
    .filter(Boolean)
    .join(" ")
    .replace(/<[^>]*>/g, " ");
  const attributes = product.attributes?.flatMap((attribute) => [
    attribute.name,
    ...(attribute.terms?.map((term) => term.name) ?? []),
  ]) ?? [];
  return [
    product.name,
    descriptions,
    product.categories.map((category) => category.name).join(" "),
    ...attributes,
  ].join(" ").toLocaleLowerCase("fa-IR");
}

function attributeTerms(product: StoreProduct, taxonomy: string, label: string): string[] {
  const attribute = product.attributes?.find((item) => item.taxonomy === taxonomy || item.name.includes(label));
  return attribute?.terms?.map((term) => term.name).filter(Boolean) ?? [];
}

function minimumPrice(product: StoreProduct): number {
  return Number(product.prices?.price_range?.min_amount || product.prices?.price || 0);
}

function matchesBudget(price: number, budget: string): boolean {
  if (!price || budget === "محدودیت ندارم") return false;
  if (budget === "زیر ۱ میلیون") return price <= 1_000_000;
  if (budget === "۱ تا ۳ میلیون") return price >= 1_000_000 && price <= 3_000_000;
  if (budget === "بیش از ۳ میلیون") return price > 3_000_000;
  return false;
}

export function recommendPerfumes(
  products: StoreProduct[],
  preferences: FinderPreferences,
): PerfumeRecommendation[] {
  const moodTerms = MOOD_TERMS[preferences.mood] ?? [];
  const seasonTerms = preferences.season === "بهار و تابستان"
    ? ["بهار", "تابستان", "چهار فصل"]
    : preferences.season === "پاییز و زمستان"
      ? ["پاییز", "زمستان", "چهار فصل"]
      : [];

  return products.flatMap((product) => {
    const text = productText(product);
    const moodMatches = moodTerms.filter((term) => text.includes(term.toLocaleLowerCase("fa-IR")));
    const availableSeasons = attributeTerms(product, "pa_season", "فصل");
    const seasonMatches = seasonTerms.filter((term) => availableSeasons.some((available) => available.includes(term)));

    // Only return a product when at least one scent or season signal supports the suggestion.
    if (moodMatches.length === 0 && seasonMatches.length === 0) return [];

    const price = minimumPrice(product);
    const budgetMatch = matchesBudget(price, preferences.budget);
    const reasons: string[] = [];
    let score = moodMatches.length * 2 + seasonMatches.length * 3;

    if (moodMatches.length) reasons.push(`نشانهٔ رایحه: ${moodMatches.slice(0, 2).join("، ")}`);
    if (seasonMatches.length) reasons.push(`فصل: ${seasonMatches.join("، ")}`);
    if (preferences.budget !== "محدودیت ندارم") {
      score += budgetMatch ? 2 : -1;
      if (budgetMatch) reasons.push("قیمت پایه در بازهٔ انتخابی");
    }
    if (product.is_in_stock) {
      score += 0.25;
      reasons.push("موجود در فروشگاه");
    }

    return [{ product, score, reasons }];
  }).sort((a, b) => b.score - a.score);
}
