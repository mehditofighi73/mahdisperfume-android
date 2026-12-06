import { describe, expect, it } from "vitest";
import { normalizePersonalNote } from "../lib/personalization";

describe("personal note normalization", () => {
  it("preserves spaces between words while trimming only at save time", () => {
    expect(normalizePersonalNote("  برای هدیه  ")).toBe("برای هدیه");
  });

  it("limits saved note length", () => {
    expect(normalizePersonalNote("x".repeat(140))).toHaveLength(120);
  });
});
