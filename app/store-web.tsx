import { useMemo, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { StoreWebSurface } from "@/components/store-web-surface";
import { palette, styles } from "@/lib/brand";
import { resolveStorePage, type CartBridgeStatus, type StoreMode } from "@/lib/store-web";

export default function StoreWebScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ mode?: string; url?: string }>();
  const mode: StoreMode = params.mode === "account" || params.mode === "cart" || params.mode === "product" ? params.mode : "store";
  const candidate = typeof params.url === "string" ? params.url : undefined;
  const page = useMemo(() => resolveStorePage(mode, candidate), [mode, candidate]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [cartStatus, setCartStatus] = useState<CartBridgeStatus | null>(null);

  const retryCart = () => {
    setCartStatus(null);
    setRetryCount((count) => count + 1);
  };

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
            onCartOpenStatus={setCartStatus}
            onLoadStart={() => { setLoading(true); setFailed(false); }}
            onLoadEnd={() => setLoading(false)}
            onError={() => { setLoading(false); setFailed(true); }}
          />
          {loading && <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, alignItems: "center", justifyContent: "center", backgroundColor: palette.cream }}><ActivityIndicator size="large" color={palette.gold} /><Text style={[styles.subtitle, { marginTop: 10 }]}>در حال اتصال امن به فروشگاه…</Text></View>}
          {failed && <View style={{ position: "absolute", left: 18, right: 18, top: 28, backgroundColor: palette.paper, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: palette.line }}><Text style={{ color: palette.ink, textAlign: "right", lineHeight: 24 }}>صفحهٔ فروشگاه بارگیری نشد. اتصال اینترنت را بررسی کن و دوباره تلاش کن.</Text><Pressable onPress={() => { setFailed(false); setLoading(true); if (mode === "cart") retryCart(); else setRetryCount((count) => count + 1); }} style={[styles.button, { marginTop: 12 }]}><Text style={styles.buttonText}>تلاش دوباره</Text></Pressable></View>}
          {mode === "cart" && cartStatus && !failed && (
            <View style={{ position: "absolute", left: 14, right: 14, bottom: 14, backgroundColor: palette.paper, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: palette.line, elevation: 4 }}>
              <Text style={{ color: palette.ink, textAlign: "right", lineHeight: 22, fontWeight: "700" }}>
                {cartStatus === "unavailable" ? "دکمهٔ سبد در سربرگ فروشگاه پیدا نشد." : "تلاش برای بازکردن سبد انجام شد."}
              </Text>
              <Text style={{ color: palette.muted, textAlign: "right", lineHeight: 20, marginTop: 3 }}>
                {cartStatus === "unavailable" ? "از آیکن سبد خرید در سربرگ خود فروشگاه استفاده کن؛ نشست و اقلام سبد همچنان در سایت نگهداری می‌شوند." : "اگر پنل سبد باز نشد، از آیکن سبد خرید در سربرگ خود فروشگاه استفاده کن. نشست و اقلام سبد همچنان در سایت نگهداری می‌شوند."}
              </Text>
              <Pressable onPress={retryCart} style={[styles.ghostButton, { marginTop: 10, alignSelf: "flex-end", paddingHorizontal: 14 }]} accessibilityRole="button">
                <Text style={{ color: palette.ink, fontWeight: "800" }}>تلاش دوباره برای بازکردن سبد</Text>
              </Pressable>
              <Pressable onPress={() => setCartStatus(null)} style={{ marginTop: 8, alignSelf: "flex-end", paddingHorizontal: 14, paddingVertical: 4 }} accessibilityRole="button" accessibilityLabel="بستن راهنمای سبد">
                <Text style={{ color: palette.muted, fontWeight: "700" }}>بستن راهنما</Text>
              </Pressable>
            </View>
          )}
        </View>
      </View>
    </ScreenContainer>
  );
}
