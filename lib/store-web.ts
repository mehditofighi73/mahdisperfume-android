export const STORE_ORIGIN = "https://mahdisperfume.com";

export type StoreMode = "account" | "cart" | "product" | "store";
export type CartBridgeStatus = "opened" | "not-open" | "unavailable";
export type StoreWebSurfaceHandle = { goBack: () => boolean };

export type StorePage = {
  title: string;
  url: string;
  openCart: boolean;
};

export function isTrustedStoreUrl(candidate: string): boolean {
  try {
    const parsed = new URL(candidate);
    return (
      parsed.protocol === "https:" &&
      parsed.hostname.toLowerCase() === "mahdisperfume.com" &&
      parsed.username === "" &&
      parsed.password === "" &&
      (parsed.port === "" || parsed.port === "443")
    );
  } catch {
    return false;
  }
}

export function shouldOpenNativeMiniCart(openCartOnLoad: boolean, bridgeStarted: boolean, loadedUrl: string): boolean {
  return openCartOnLoad && !bridgeStarted && isTrustedStoreUrl(loadedUrl);
}

export function resolveStorePage(mode: StoreMode, candidate?: string): StorePage {
  if (mode === "account") {
    return { title: "ورود و حساب کاربری", url: `${STORE_ORIGIN}/my-account/`, openCart: false };
  }
  if (mode === "cart") {
    return { title: "سبد خرید فروشگاه", url: `${STORE_ORIGIN}/`, openCart: true };
  }
  if (mode === "product") {
    if (candidate && isTrustedStoreUrl(candidate)) {
      return { title: "انتخاب و خرید محصول", url: new URL(candidate).toString(), openCart: false };
    }
    return { title: "فروشگاه عطریات مهدیس", url: STORE_ORIGIN, openCart: false };
  }
  return { title: "فروشگاه عطریات مهدیس", url: STORE_ORIGIN, openCart: false };
}

export function parseCartBridgeMessage(data: string): CartBridgeStatus | null {
  if (data.length > 256) return null;
  try {
    const message: unknown = JSON.parse(data);
    if (!message || typeof message !== "object") return null;
    const candidate = message as { type?: unknown; status?: unknown };
    if (candidate.type !== "mahdisperfume.cart") return null;
    return candidate.status === "opened" || candidate.status === "not-open" || candidate.status === "unavailable"
      ? candidate.status
      : null;
  } catch {
    return null;
  }
}
