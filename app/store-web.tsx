import { useMemo, useRef, useState, useEffect } from "react";
import { ActivityIndicator, Animated, BackHandler, Platform, Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { StoreWebSurface } from "@/components/store-web-surface";
import { palette, styles } from "@/lib/brand";
import { resolveStorePage, type CartBridgeStatus, type StoreMode, type StoreWebSurfaceHandle } from "@/lib/store-web";

export default function StoreWebScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ mode?: string; url?: string }>();
  const mode: StoreMode = params.mode === "account" || params.mode === "cart" || params.mode === "product" ? params.mode : "store";
  const candidate = typeof params.url === "string" ? params.url : undefined;
  const page = useMemo(() => resolveStorePage(mode, candidate), [mode, candidate]);
  const [overlayVisible, setOverlayVisible] = useState(true);
  const [failed, setFailed] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [cartStatus, setCartStatus] = useState<CartBridgeStatus | null>(null);
  const webRef = useRef<StoreWebSurfaceHandle>(null);
  const [overlayOpacity] = useState(() => new Animated.Value(1));

  const goBack = () => {
    if (webRef.current?.goBack()) return;
    if (router.canGoBack()) router.back();
    else router.replace("/(tabs)");
  };

  useEffect(() => {
    if (Platform.OS !== "android") return;
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      if (webRef.current?.goBack()) return true;
      if (router.canGoBack()) {
        router.back();
        return true;
      }
      return false;
    });
    return () => subscription.remove();
  }, [router]);

  const retryCart = () => {
    setCartStatus(null);
    setRetryCount((count) => count + 1);
  };
  const beginLoad = () => {
    overlayOpacity.setValue(1);
    setOverlayVisible(true);
    setFailed(false);
  };
  const finishLoad = () => {
    Animated.timing(overlayOpacity, { toValue: 0, duration: 260, useNativeDriver: true }).start(({ finished }) => {
      if (finished) setOverlayVisible(false);
    });
  };

  return (
    <ScreenContainer className="p-0">
      <View style={{ flex: 1, backgroundColor: palette.cream }}>
        <View style={{ minHeight: 54, paddingHorizontal: 14, flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: palette.paper, borderBottomWidth: 1, borderBottomColor: palette.line }}>
          <Pressable onPress={goBack} style={{ width: 40, height: 40, alignItems: "center", justifyContent: "center" }} accessibilityLabel="بازگشت">
            <Ionicons name="arrow-forward" size={22} color={palette.ink} />
          </Pressable>
          <Text style={{ flex: 1, color: palette.ink, fontSize: 15, fontWeight: "800", textAlign: "right" }}>{page.title}</Text>
          <View style={{ width: 40, alignItems: "center" }}><Ionicons name={mode === "cart" ? "bag-handle-outline" : "shield-checkmark-outline"} size={19} color={palette.gold} /></View>
        </View>
        <View style={{ flex: 1 }}>
          <StoreWebSurface
            ref={webRef}
            key={`${mode}:${page.url}:${retryCount}`}
            uri={page.url}
            openCartOnLoad={page.openCart}
            onCartOpenStatus={setCartStatus}
            onLoadStart={beginLoad}
            onLoadEnd={finishLoad}
            onError={() => { finishLoad(); setFailed(true); }}
          />
          {overlayVisible && <Animated.View pointerEvents="none" style={{ position: "absolute", inset: 0, opacity: overlayOpacity, backgroundColor: palette.cream, padding: 20, justifyContent: "center" }}>
            <View style={{ alignSelf: "center", width: 50, height: 50, borderRadius: 25, backgroundColor: palette.paper, alignItems: "center", justifyContent: "center", marginBottom: 15 }}><ActivityIndicator size="small" color={palette.gold} /></View>
            {["88%", "100%", "72%"].map((width, index) => <View key={index} style={{ alignSelf: "flex-end", width, height: index === 1 ? 150 : 22, borderRadius: 12, backgroundColor: palette.paper, marginBottom: 12, borderWidth: 1, borderColor: palette.line }} />)}
            <Text style={[styles.subtitle, { marginTop: 6, textAlign: "center" }]}>در حال اتصال امن به فروشگاه…</Text>
          </Animated.View>}
          {failed && <View style={{ position: "absolute", left: 18, right: 18, top: 28, backgroundColor: palette.paper, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: palette.line }}><Text style={{ color: palette.ink, textAlign: "right", lineHeight: 24 }}>صفحهٔ فروشگاه بارگیری نشد. اتصال اینترنت را بررسی کن و دوباره تلاش کن.</Text><Pressable onPress={() => { beginLoad(); if (mode === "cart") retryCart(); else setRetryCount((count) => count + 1); }} style={[styles.button, { marginTop: 12 }]}><Text style={styles.buttonText}>تلاش دوباره</Text></Pressable></View>}
          {mode === "cart" && cartStatus && cartStatus !== "opened" && !failed && (
            <View style={{ position: "absolute", left: 14, right: 14, bottom: 14, backgroundColor: palette.paper, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: palette.line, elevation: 4 }}>
              <Text style={{ color: palette.ink, textAlign: "right", lineHeight: 22, fontWeight: "700" }}>
                {cartStatus === "unavailable" ? "دکمهٔ سبد در سربرگ فروشگاه پیدا نشد." : "پنل سبد باز نشد."}
              </Text>
              <Text style={{ color: palette.muted, textAlign: "right", lineHeight: 20, marginTop: 3 }}>از آیکن سبد خرید در سربرگ سایت استفاده کن؛ نشست و اقلام سبد در خود فروشگاه می‌مانند.</Text>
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
