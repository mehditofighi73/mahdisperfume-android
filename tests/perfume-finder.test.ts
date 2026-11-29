import { describe, expect, it } from "vitest";
import type { StoreProduct } from "../lib/store-api";
import { recommendPerfumes } from "../lib/perfume-finder";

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
});
