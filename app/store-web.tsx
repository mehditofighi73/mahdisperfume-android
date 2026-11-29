import { useMemo, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { StoreWebSurface } from "@/components/store-web-surface";
import { palette, styles } from "@/lib/brand";

const STORE_ORIGIN = "https://mahdisperfume.com";
type StoreMode = "account" | "cart" | "product" | "store";

function resolvePage(mode: StoreMode, candidate?: string): { title: string; url: string; openCart: boolean } {
  if (mode === "account") return { title: "ورود و حساب کاربری", url: `${STORE_ORIGIN}/my-account/`, openCart: false };
  if (mode === "cart") return { title: "سبد خرید فروشگاه", url: `${STORE_ORIGIN}/`, openCart: true };
  if (mode === "product") {
    try {
      const parsed = new URL(candidate ?? "");
      if (parsed.protocol === "https:" && parsed.hostname === "mahdisperfume.com") {
        return { title: "انتخاب و خرید محصول", url: parsed.toString(), openCart: false };
      }
    } catch {
      // Invalid or non-store destinations fall through to the official store home.
    }
    return { title: "فروشگاه عطریات مهدیس", url: STORE_ORIGIN, openCart: false };
  }
  return { title: "فروشگاه عطریات مهدیس", url: STORE_ORIGIN, openCart: false };
}

export default function StoreWebScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ mode?: string; url?: string }>();
  const mode: StoreMode = params.mode === "account" || params.mode === "cart" || params.mode === "product" ? params.mode : "store";
  const candidate = typeof params.url === "string" ? params.url : undefined;
  const page = useMemo(() => resolvePage(mode, candidate), [mode, candidate]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  return (
    <ScreenContainer className="p-0">
      <View style={{ flex: 1, backgroundColor: palette.cream }}>
        <View style={{ minHeight: 54, paddingHorizontal: 14, flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: palette.paper, borderBottomWidth: 1, borderBottomColor: palette.line }}>
          <Pressable onPress={() => router.back()} style={{ width: 40, height: 40, alignItems: "center", justifyContent: "center" }} accessibilityLabel="بازگشت">
            <Ionicons name="arrow-forward" size={22} color={palette.ink} />
          </Pressable>
          <Text style={{ flex: 1, color: palette.ink, fontSize: 15, fontWeight: "800", textAlign: "right" }}>{page.title}</Text>
          <View style={{ width: 40, alignItems: "center" }}><Ionicons name={mode === "cart" ? "bag-handle-outline" : "shield-checkmark-outline"} size={19} color={palette.gold} /></View>
        </View>
        <View style={{ flex: 1 }}>
          <StoreWebSurface
            key={`${mode}:${page.url}:${retryCount}`}
            uri={page.url}
            openCartOnLoad={page.openCart}
            onLoadStart={() => { setLoading(true); setFailed(false); }}
            onLoadEnd={() => setLoading(false)}
            onError={() => { setLoading(false); setFailed(true); }}
          />
          {loading && <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, alignItems: "center", justifyContent: "center", backgroundColor: palette.cream }}><ActivityIndicator size="large" color={palette.gold} /><Text style={[styles.subtitle, { marginTop: 10 }]}>در حال اتصال امن به فروشگاه…</Text></View>}
          {failed && <View style={{ position: "absolute", left: 18, right: 18, top: 28, backgroundColor: palette.paper, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: palette.line }}><Text style={{ color: palette.ink, textAlign: "right", lineHeight: 24 }}>صفحهٔ فروشگاه بارگیری نشد. اتصال اینترنت را بررسی کن و دوباره تلاش کن.</Text><Pressable onPress={() => { setFailed(false); setLoading(true); setRetryCount((count) => count + 1); }} style={[styles.button, { marginTop: 12 }]}><Text style={styles.buttonText}>تلاش دوباره</Text></Pressable></View>}
        </View>
      </View>
    </ScreenContainer>
  );
}
