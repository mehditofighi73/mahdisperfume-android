import { Linking, Platform } from "react-native";
import * as WebBrowser from "expo-web-browser";
import { isTrustedStoreUrl } from "@/lib/store-web";

export async function openStoreUrl(url: string) {
  if (!isTrustedStoreUrl(url)) {
    throw new Error("نشانی خارج از دامنهٔ فروشگاه است.");
  }
  if (Platform.OS === "web") {
    if (typeof window !== "undefined") window.open(url, "_blank", "noopener,noreferrer");
    return;
  }
  await WebBrowser.openBrowserAsync(url, { presentationStyle: WebBrowser.WebBrowserPresentationStyle.FULL_SCREEN });
}
