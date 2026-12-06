import { describe, expect, it } from "vitest";
import {
  isTrustedStoreUrl,
  parseCartBridgeMessage,
  resolveStorePage,
  shouldOpenNativeMiniCart,
} from "../lib/store-web";

describe("store WebView destinations", () => {
  it("uses the official account page and store home for cart", () => {
    expect(resolveStorePage("account")).toEqual({
      title: "ورود و حساب کاربری",
      url: "https://mahdisperfume.com/my-account/",
      openCart: false,
    });
    expect(resolveStorePage("cart")).toEqual({
      title: "سبد خرید فروشگاه",
      url: "https://mahdisperfume.com/",
      openCart: true,
    });
  });

  it("preserves valid secure product links on the exact store host", () => {
    expect(
      resolveStorePage("product", "https://mahdisperfume.com/product/perfume?size=50#details"),
    ).toEqual({
      title: "انتخاب و خرید محصول",
      url: "https://mahdisperfume.com/product/perfume?size=50#details",
      openCart: false,
    });
  });

  it.each([
    "http://mahdisperfume.com/product/perfume",
    "https://mahdisperfume.com.evil.test/product/perfume",
    "https://mahdisperfume.com@evil.test/product/perfume",
    "https://user:pass@mahdisperfume.com/product/perfume",
    "https://mahdisperfume.com:8443/product/perfume",
    "not a URL",
  ])("rejects untrusted product destination %s", (url) => {
    expect(isTrustedStoreUrl(url)).toBe(false);
    expect(resolveStorePage("product", url)).toEqual({
      title: "فروشگاه عطریات مهدیس",
      url: "https://mahdisperfume.com",
      openCart: false,
    });
  });

  it("accepts the canonical HTTPS host with the default port", () => {
    expect(isTrustedStoreUrl("https://mahdisperfume.com:443/search?q=عطر")).toBe(true);
  });

  it("only bridges the initially loaded official store page and never a later checkout redirect", () => {
    expect(shouldOpenNativeMiniCart(true, false, "https://mahdisperfume.com/")).toBe(true);
    expect(shouldOpenNativeMiniCart(true, true, "https://mahdisperfume.com/checkout/")).toBe(false);
    expect(shouldOpenNativeMiniCart(true, false, "https://gateway.example/pay")).toBe(false);
    expect(shouldOpenNativeMiniCart(false, false, "https://mahdisperfume.com/")).toBe(false);
  });
});

describe("mini-cart bridge messages", () => {
  it.each(["opened", "not-open", "unavailable"] as const)("parses the %s result", (status) => {
    expect(
      parseCartBridgeMessage(JSON.stringify({ type: "mahdisperfume.cart", status })),
    ).toBe(status);
  });

  it.each([
    "not json",
    JSON.stringify({ type: "other.bridge", status: "opened" }),
    JSON.stringify({ type: "mahdisperfume.cart", status: "attempted" }),
    "x".repeat(257),
  ])("ignores malformed or unrelated messages", (message) => {
    expect(parseCartBridgeMessage(message)).toBeNull();
  });
});
