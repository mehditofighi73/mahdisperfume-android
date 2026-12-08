import type { StoreProduct } from "./store-api";

export type FinderMode = "self" | "gift";
export const GIFT_MOOD_UNKNOWN = "سلیقه‌اش را نمی‌دانم";
export const NO_GENDER_PREFERENCE = "فرقی ندارد";
export type FinderPreferences = {
  mood: string;
  season: string;
  budget: string;
  mode?: FinderMode;
  recipientGender?: string;
};
export type PerfumeRecommendation = { product: StoreProduct; score: number; reasons: string[] };

const MOOD_TERMS: Record<string, string[]> = {
  شیرین: ["شیرین", "وانیل", "کارامل", "شکلات", "گورماند", "مارشمالو", "عسل"],
  خنک: ["خنک", "تازه", "آبی", "دریایی", "مرکبات", "اسطوخودوس", "سبز", "fresh", "aquatic"],
  گلی: ["گلی", "گل", "یاس", "رز", "مریم", "شکوفه", "floral"],
  چوبی: ["چوبی", "چوب", "عود", "سدر", "صندل", "دودی", "woody"],
  مرکباتی: ["مرکبات", "ترنج", "لیمو", "پرتقال", "نارنگی", "گریپ‌فروت", "citrus"],
};

const FEMALE_TERMS = ["زنانه", "خانم", "بانوان", "دختر", "female", "women", "woman", "for her", "ladies"];
const MALE_TERMS = ["مردانه", "آقا", "آقایان", "پسر", "male", "men", "man", "for him"];
const UNISEX_TERMS = ["یونیسکس", "مشترک", "زن و مرد", "هر دو جنس", "unisex", "all genders"];

function normalizeTerm(value: string): string {
  return value
    .toLocaleLowerCase("fa-IR")
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/\u200c/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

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

function productGenderTerms(product: StoreProduct): string[] {
  return product.attributes?.filter((attribute) => {
    const identity = `${attribute.taxonomy ?? ""} ${attribute.name}`.toLocaleLowerCase("fa-IR");
    return identity.includes("gender") || identity.includes("sex") || attribute.name.includes("جنسیت");
  }).flatMap((attribute) => attribute.terms?.map((term) => term.name).filter(Boolean) ?? []) ?? [];
}

function containsAlias(values: string[], aliases: string[]): boolean {
  return values.some((value) => {
    const normalized = normalizeTerm(value);
    return aliases.some((alias) => normalized.includes(normalizeTerm(alias)));
  });
}

function recipientGenderMatch(product: StoreProduct, preference: string): { matches: boolean; reason?: string } {
  if (preference === NO_GENDER_PREFERENCE) return { matches: true };
  const values = productGenderTerms(product);
  if (containsAlias(values, UNISEX_TERMS)) {
    return { matches: true, reason: "یونیسکس در ویژگی‌های ثبت‌شدهٔ محصول" };
  }
  const aliases = preference === "زنانه" ? FEMALE_TERMS : preference === "مردانه" ? MALE_TERMS : [];
  const matches = aliases.length > 0 && containsAlias(values, aliases);
  return matches
    ? { matches: true, reason: `ویژگی جنسیت محصول با انتخاب «${preference}» هم‌خوان است` }
    : { matches: false };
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
  const moodTerms = preferences.mood === GIFT_MOOD_UNKNOWN ? [] : MOOD_TERMS[preferences.mood] ?? [];
  const seasonTerms = preferences.season === "بهار و تابستان"
    ? ["بهار", "تابستان", "چهار فصل"]
    : preferences.season === "پاییز و زمستان"
      ? ["پاییز", "زمستان", "چهار فصل"]
      : [];
  const giftMode = preferences.mode === "gift";
  const selectedGender = giftMode ? (preferences.recipientGender ?? NO_GENDER_PREFERENCE) : NO_GENDER_PREFERENCE;

  return products.flatMap((product) => {
    const text = productText(product);
    const moodMatches = moodTerms.filter((term) => text.includes(term.toLocaleLowerCase("fa-IR")));
    const availableSeasons = attributeTerms(product, "pa_season", "فصل");
    const seasonMatches = seasonTerms.filter((term) => availableSeasons.some((available) => available.includes(term)));
    const genderEvidence = giftMode ? recipientGenderMatch(product, selectedGender) : { matches: true };
    if (giftMode && selectedGender !== NO_GENDER_PREFERENCE && !genderEvidence.matches) return [];

    // A preference alone is not evidence: at least one actual scent, season or selected gender signal must match.
    if (moodMatches.length === 0 && seasonMatches.length === 0 && !genderEvidence.reason) return [];

    const price = minimumPrice(product);
    const budgetMatch = matchesBudget(price, preferences.budget);
    // Gift budgets are a ceiling based on the catalog's starting price; personal mode keeps its existing soft ranking.
    if (giftMode && preferences.budget !== "محدودیت ندارم" && (!price || !budgetMatch)) return [];

    const reasons: string[] = [];
    let score = moodMatches.length * 2 + seasonMatches.length * 3 + (genderEvidence.reason ? 2 : 0);

    if (moodMatches.length) reasons.push(`نشانهٔ رایحه: ${moodMatches.slice(0, 2).join("، ")}`);
    if (seasonMatches.length) reasons.push(`فصل: ${seasonMatches.join("، ")}`);
    if (genderEvidence.reason) reasons.push(genderEvidence.reason);
    if (preferences.budget !== "محدودیت ندارم") {
      score += budgetMatch ? 2 : -1;
      if (budgetMatch) reasons.push("قیمت شروع در بازهٔ انتخابی");
    }
    if (product.is_in_stock) {
      score += 0.25;
      reasons.push("موجود در فروشگاه");
    }

    return [{ product, score, reasons }];
  }).sort((a, b) => b.score - a.score);
}
