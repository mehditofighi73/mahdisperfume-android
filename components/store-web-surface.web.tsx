import { forwardRef, useImperativeHandle } from "react";
import { Linking, Platform, Pressable, Text, View } from "react-native";
import { palette, styles } from "@/lib/brand";
import type { CartBridgeStatus, StoreWebSurfaceHandle } from "@/lib/store-web";

type Props = {
  uri: string;
  openCartOnLoad: boolean;
  onLoadStart: () => void;
  onLoadEnd: () => void;
  onError: () => void;
  onCartOpenStatus?: (status: CartBridgeStatus) => void;
};

export const StoreWebSurface = forwardRef<StoreWebSurfaceHandle, Props>(function StoreWebSurface({ uri, openCartOnLoad, onLoadEnd }, ref) {
  useImperativeHandle(ref, () => ({ goBack: () => false }), []);
  const destination = openCartOnLoad ? `${uri}#elementor-menu-cart__toggle_button` : uri;
  const open = () => {
    if (Platform.OS === "web" && typeof window !== "undefined") {
      window.open(destination, "_blank", "noopener,noreferrer");
    } else {
      void Linking.openURL(destination);
    }
    onLoadEnd();
  };

  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 12 }}>
      <Text style={styles.sectionTitle}>ادامه در فروشگاه رسمی مهدیس</Text>
      <Text style={{ color: palette.muted, textAlign: "center", lineHeight: 22 }}>
        برای حفظ ورود و سبد خرید، صفحهٔ رسمی فروشگاه را در مرورگر باز کن.
      </Text>
      <Pressable onPress={open} style={styles.button}><Text style={styles.buttonText}>بازکردن فروشگاه</Text></Pressable>
    </View>
  );
});
