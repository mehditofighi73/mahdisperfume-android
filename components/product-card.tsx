import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { StoreProduct } from "@/lib/store-api";
import { priceLabel } from "@/lib/store-api";
import { palette } from "@/lib/brand";

export function ProductCard({
  product,
  onPress,
  favorite = false,
  compared = false,
  onFavorite,
  onCompare,
  recommendationReason,
  fullWidth = false,
}: {
  product: StoreProduct;
  onPress: () => void;
  favorite?: boolean;
  compared?: boolean;
  onFavorite?: () => void;
  onCompare?: () => void;
  recommendationReason?: string;
  fullWidth?: boolean;
}) {
  const image = product.images?.[0];
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, fullWidth && styles.fullWidth, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel={`جزئیات ${product.name}`}>
      <View style={styles.imageWrap}>
        {image?.src ? (
          <Image source={{ uri: image.src }} style={styles.image} contentFit="cover" transition={180} cachePolicy="memory-disk" accessibilityLabel={image.alt || product.name} />
        ) : (
          <View style={[styles.image, styles.noImage]}><Ionicons name="flask-outline" size={30} color={palette.gold} /></View>
        )}
        {!product.is_in_stock && <View style={styles.outTag}><Text style={styles.outText}>ناموجود</Text></View>}
        {onFavorite && <Pressable onPress={onFavorite} style={styles.favButton} hitSlop={8} accessibilityLabel={favorite ? "حذف از علاقه‌مندی" : "افزودن به علاقه‌مندی"}><Ionicons name={favorite ? "heart" : "heart-outline"} size={19} color={favorite ? palette.red : palette.ink} /></Pressable>}
      </View>
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={2}>{product.name.split("|")[0].trim()}</Text>
        <Text style={styles.price} numberOfLines={1}>{priceLabel(product)}</Text>
        {recommendationReason ? <Text style={styles.reason} numberOfLines={2}>{recommendationReason}</Text> : null}
        <View style={styles.bottomRow}>
          <Text style={styles.small}>{product.has_options ? "انتخاب حجم در سایت" : product.is_in_stock ? "آمادهٔ سفارش" : "ناموجود"}</Text>
          {onCompare && <Pressable onPress={onCompare} hitSlop={10} style={styles.compareButton} accessibilityLabel={compared ? "حذف از مقایسه" : "افزودن به مقایسه"}><Ionicons name={compared ? "checkmark-circle" : "git-compare-outline"} size={17} color={compared ? palette.gold : palette.muted} /></Pressable>}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { width: "48.4%", backgroundColor: palette.paper, borderRadius: 18, borderWidth: 1, borderColor: palette.line, overflow: "hidden", marginBottom: 12 },
  fullWidth: { width: "100%" },
  pressed: { opacity: 0.88, transform: [{ scale: 0.99 }] },
  imageWrap: { position: "relative", backgroundColor: "#F1ECE4" },
  image: { width: "100%", aspectRatio: 0.98, backgroundColor: "#F1ECE4" },
  noImage: { alignItems: "center", justifyContent: "center" },
  outTag: { position: "absolute", top: 9, left: 8, backgroundColor: "rgba(33,24,18,0.82)", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  outText: { color: palette.white, fontSize: 10, fontWeight: "700" },
  favButton: { position: "absolute", top: 8, right: 8, width: 34, height: 34, borderRadius: 17, backgroundColor: "rgba(255,254,252,0.93)", alignItems: "center", justifyContent: "center" },
  body: { paddingHorizontal: 10, paddingTop: 10, paddingBottom: 9, gap: 6 },
  name: { minHeight: 40, color: palette.ink, fontSize: 13, fontWeight: "700", lineHeight: 20, textAlign: "right", writingDirection: "rtl" },
  price: { color: palette.gold, fontSize: 12, fontWeight: "800", textAlign: "right", writingDirection: "rtl" },
  reason: { color: palette.muted, fontSize: 10, lineHeight: 16, textAlign: "right", writingDirection: "rtl" },
  bottomRow: { minHeight: 22, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  small: { flex: 1, color: palette.muted, fontSize: 10, textAlign: "right", writingDirection: "rtl" },
  compareButton: { paddingLeft: 5 },
});
