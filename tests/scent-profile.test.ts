import { describe, expect, it } from "vitest";
import type { StoreProduct } from "../lib/store-api";
import { buildScentProfile, recommendFromScentProfile } from "../lib/scent-profile";

function product(overrides: Partial<StoreProduct> = {}): StoreProduct {
  return {
    id: 1,
    name: "عطر چوبی گرم",
    slug: "woody-warm",
    permalink: "https://mahdisperfume.com/product/woody-warm",
    type: "simple",
    prices: { price: "1200000", regular_price: "1200000", sale_price: "", price_range: { min_amount: "1200000", max_amount: "1200000" } },
    images: [],
    categories: [],
    attributes: [
      { id: 1, name: "طبع رایحه", taxonomy: "pa_nature", terms: [{ id: 1, name: "گرم", slug: "warm" }] },
      { id: 2, name: "فصل", taxonomy: "pa_season", terms: [{ id: 2, name: "زمستان", slug: "winter" }] },
      { id: 3, name: "گروه بویایی", taxonomy: "pa_olfactory-group", terms: [{ id: 3, name: "چوبی", slug: "woody" }] },
      { id: 4, name: "برند", taxonomy: "pa_brand", terms: [{ id: 4, name: "آمواج", slug: "amouage" }] },
    ],
    brands: [{ id: 4, name: "آمواج", slug: "amouage" }],
    is_in_stock: true,
    ...overrides,
  };
}

describe("local scent profile", () => {
  it("builds non-sensitive profile signals from quiz choices and saved interactions", () => {
    const profile = buildScentProfile([product()], [], [{ mood: "چوبی", season: "پاییز و زمستان", budget: "۱ تا ۳ میلیون" }]);
    expect(profile.hasSignals).toBe(true);
    expect(profile.moods[0]?.label).toBe("چوبی");
    expect(profile.natures[0]?.label).toBe("گرم");
    expect(profile.scentGroups[0]?.label).toBe("چوبی");
    expect(profile.brands[0]?.label).toBe("آمواج");
  });

  it("returns explanatory personal matches and can restrict results to in-stock products", () => {
    const profile = buildScentProfile([product()], [], [{ mood: "چوبی", season: "پاییز و زمستان", budget: "۱ تا ۳ میلیون" }]);
    const available = product({ id: 2, name: "عطر چوبی گرم آمواج" });
    const unavailable = product({ id: 3, is_in_stock: false });
    const results = recommendFromScentProfile([available, unavailable], profile, { onlyAvailable: true });
    expect(results.map((item) => item.product.id)).toEqual([2]);
    expect(results[0].reasons.join(" ")).toContain("انتخاب‌های شما");
  });

  it("does not invent personal recommendations before any useful interaction", () => {
    expect(recommendFromScentProfile([product()], buildScentProfile([], [], []))).toEqual([]);
  });

  it("does not mix gift-recipient answers into the phone owner's scent profile", () => {
    const profile = buildScentProfile([], [], [{
      mode: "gift",
      recipientGender: "مردانه",
      mood: "چوبی",
      season: "پاییز و زمستان",
      budget: "۱ تا ۳ میلیون",
    }]);
    expect(profile.hasSignals).toBe(false);
    expect(profile.interactionCount).toBe(0);
  });
});
