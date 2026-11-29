import { Linking, Platform } from "react-native";
import * as WebBrowser from "expo-web-browser";

const STORE_ORIGIN = "https://mahdisperfume.com";

export async function openStoreUrl(url: string) {
  if (!url.startsWith(`${STORE_ORIGIN}/`) && url !== STORE_ORIGIN) {
    throw new Error("نشانی خارج از دامنهٔ فروشگاه است.");
  }
  if (Platform.OS === "web") {
    if (typeof window !== "undefined") window.open(url, "_blank", "noopener,noreferrer");
    return;
  }
  await WebBrowser.openBrowserAsync(url, { presentationStyle: WebBrowser.WebBrowserPresentationStyle.FULL_SCREEN });
}
