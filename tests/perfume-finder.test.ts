import { describe, expect, it } from "vitest";
import type { StoreProduct } from "../lib/store-api";
import { GIFT_MOOD_UNKNOWN, NO_GENDER_PREFERENCE, recommendPerfumes } from "../lib/perfume-finder";

function product(overrides: Partial<StoreProduct> = {}): StoreProduct {
  return {
    id: 1,
    name: "عطر وانیل شیرین",
    slug: "sweet-vanilla",
    permalink: "https://mahdisperfume.com/product/sweet-vanilla",
    type: "simple",
    prices: { price: "800000", regular_price: "800000", sale_price: "", price_range: { min_amount: "800000", max_amount: "800000" } },
    images: [],
    categories: [],
    attributes: [
      { id: 6, name: "نوع رایحه", taxonomy: "pa_nature", terms: [{ id: 1, name: "شیرین", slug: "sweet" }] },
      { id: 2, name: "فصل", taxonomy: "pa_season", terms: [{ id: 2, name: "پاییز", slug: "autumn" }, { id: 3, name: "زمستان", slug: "winter" }] },
    ],
    is_in_stock: true,
    ...overrides,
  };
}

describe("recommendPerfumes", () => {
  it("explains the actual scent, season and budget signals used for a match", () => {
    const result = recommendPerfumes([product()], {
      mood: "شیرین",
      season: "پاییز و زمستان",
      budget: "زیر ۱ میلیون",
    });
    expect(result).toHaveLength(1);
    expect(result[0].reasons.join(" ")).toContain("وانیل");
    expect(result[0].reasons.join(" ")).toContain("پاییز");
    expect(result[0].reasons.join(" ")).toContain("بازهٔ انتخابی");
  });

  it("does not invent a personal match when neither scent nor season matches", () => {
    const unrelated = product({
      name: "عطر گل رز",
      attributes: [{ id: 2, name: "فصل", taxonomy: "pa_season", terms: [{ id: 4, name: "بهار", slug: "spring" }] }],
    });
    expect(recommendPerfumes([unrelated], {
      mood: "چوبی",
      season: "پاییز و زمستان",
      budget: "محدودیت ندارم",
    })).toEqual([]);
  });

  it("ranks in-budget matches above otherwise similar products", () => {
    const inBudget = product({ id: 1 });
    const overBudget = product({
      id: 2,
      prices: { price: "2500000", regular_price: "2500000", sale_price: "", price_range: { min_amount: "2500000", max_amount: "2500000" } },
    });
    const result = recommendPerfumes([overBudget, inBudget], {
      mood: "شیرین",
      season: "پاییز و زمستان",
      budget: "زیر ۱ میلیون",
    });
    expect(result[0].product.id).toBe(1);
  });

  it("matches gifts to real gender attributes and includes unisex products", () => {
    const baseAttributes = product().attributes ?? [];
    const female = product({ id: 11, attributes: [...baseAttributes, { id: 8, name: "جنسیت", taxonomy: "pa_gender", terms: [{ id: 8, name: "زنانه", slug: "female" }] }] });
    const male = product({ id: 12, attributes: [...baseAttributes, { id: 8, name: "جنسیت", taxonomy: "pa_gender", terms: [{ id: 9, name: "مردانه", slug: "male" }] }] });
    const unisex = product({ id: 13, attributes: [...baseAttributes, { id: 8, name: "جنسیت", taxonomy: "pa_gender", terms: [{ id: 10, name: "یونیسکس", slug: "unisex" }] }] });

    const result = recommendPerfumes([male, unisex, female], {
      mode: "gift",
      recipientGender: "زنانه",
      mood: "شیرین",
      season: "همهٔ فصل‌ها",
      budget: "زیر ۱ میلیون",
    });

    expect(result.map((item) => item.product.id)).toEqual([13, 11]);
    expect(result[0].reasons.join(" ")).toContain("یونیسکس");
    expect(result[1].reasons.join(" ")).toContain("جنسیت");
  });

  it("does not invent a gift match when all evidence is unknown", () => {
    expect(recommendPerfumes([product()], {
      mode: "gift",
      recipientGender: NO_GENDER_PREFERENCE,
      mood: GIFT_MOOD_UNKNOWN,
      season: "همهٔ فصل‌ها",
      budget: "محدودیت ندارم",
    })).toEqual([]);
  });

  it("keeps gift recommendations within the selected starting-price budget", () => {
    expect(recommendPerfumes([product({ prices: { price: "2500000", regular_price: "2500000", sale_price: "", price_range: { min_amount: "2500000", max_amount: "2500000" } } })], {
      mode: "gift",
      recipientGender: NO_GENDER_PREFERENCE,
      mood: "شیرین",
      season: "همهٔ فصل‌ها",
      budget: "زیر ۱ میلیون",
    })).toEqual([]);
  });
});
