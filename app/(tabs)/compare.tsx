import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { palette, styles } from "@/lib/brand";
import { getAttribute, priceLabel } from "@/lib/store-api";
import type { StoreProduct } from "@/lib/store-api";
import { useAppState } from "@/lib/app-state";
import { PersonalNoteInput } from "@/components/personal-note-input";

export default function CompareScreen() {
  const router = useRouter();
  const { compare, notes, setPersonalNote, toggleCompare } = useAppState();
  const openProduct = (product: StoreProduct) => router.push({ pathname: "/product/[id]", params: { id: String(product.id) } });
  const rows: { label: string; value: (product: StoreProduct) => string }[] = [
    { label: "قیمت", value: priceLabel },
    { label: "جنسیت", value: (p) => getAttribute(p, "جنسیت").join("، ") || "در صفحهٔ محصول" },
    { label: "فصل", value: (p) => getAttribute(p, "فصل").join("، ") || "در صفحهٔ محصول" },
    { label: "طبع رایحه", value: (p) => getAttribute(p, "pa_nature").join("، ") || "در صفحهٔ محصول" },
    { label: "گروه بویایی", value: (p) => getAttribute(p, "گروه بویایی").join("، ") || "در صفحهٔ محصول" },
    { label: "حجم‌های موجود", value: (p) => getAttribute(p, "حجم").join("، ") || (p.has_options ? "انتخاب در سایت" : "یک گزینه") },
    { label: "وضعیت", value: (p) => p.is_in_stock ? "موجود" : "ناموجود" },
  ];
  return (
    <ScreenContainer className="p-0">
      <ScrollView style={styles.screen} contentContainerStyle={styles.content} horizontal={false} showsVerticalScrollIndicator={false}>
        <View style={{ paddingTop: 12, paddingBottom: 18, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}><Pressable onPress={() => router.push("/(tabs)/catalog")}><Text style={{ color: palette.gold, fontWeight: "800" }}>افزودن عطر</Text></Pressable><View style={{ alignItems: "flex-end" }}><Text style={styles.title}>مقایسهٔ عطرها</Text><Text style={styles.subtitle}>حداکثر سه رایحه را کنار هم ببین.</Text></View></View>
        {compare.length === 0 ? <View style={{ padding: 24, borderRadius: 18, backgroundColor: palette.paper, alignItems: "center", gap: 10, borderWidth: 1, borderColor: palette.line }}><Ionicons name="git-compare-outline" size={30} color={palette.gold} /><Text style={styles.sectionTitle}>هنوز عطری انتخاب نشده</Text><Text style={styles.subtitle}>روی آیکن مقایسهٔ کارت محصول بزن تا به این بخش اضافه شود.</Text><Pressable onPress={() => router.push("/(tabs)/catalog")} style={[styles.button, { marginTop: 6 }]}><Text style={styles.buttonText}>گشت‌وگذار در فروشگاه</Text></Pressable></View> : <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingBottom: 14 }}>
            {compare.map((product) => <View key={product.id} style={{ width: 215, backgroundColor: palette.paper, borderRadius: 18, overflow: "hidden", borderWidth: 1, borderColor: palette.line }}>
              <Pressable onPress={() => toggleCompare(product)} style={{ position: "absolute", zIndex: 2, top: 8, right: 8, width: 32, height: 32, borderRadius: 16, backgroundColor: palette.white, alignItems: "center", justifyContent: "center" }} accessibilityLabel="حذف از مقایسه"><Ionicons name="close" size={18} color={palette.ink} /></Pressable>
              <Pressable onPress={() => openProduct(product)}>{product.images?.[0]?.src ? <Image source={{ uri: product.images[0].src }} style={{ width: "100%", height: 190, backgroundColor: palette.sand }} resizeMode="cover" /> : <View style={{ height: 190, backgroundColor: palette.sand, alignItems: "center", justifyContent: "center" }}><Ionicons name="flask-outline" size={30} color={palette.gold} /></View>}</Pressable>
              <View style={{ padding: 12, alignItems: "flex-end", gap: 9 }}><Text numberOfLines={2} style={{ color: palette.ink, fontWeight: "800", lineHeight: 20, textAlign: "right", minHeight: 40 }}>{product.name.split("|")[0].trim()}</Text><PersonalNoteInput value={notes[String(product.id)] ?? ""} onSave={(note) => setPersonalNote(product.id, note)} placeholder="یادداشت کوتاه" /></View>
            </View>)}
          </ScrollView>
          <View style={{ backgroundColor: palette.paper, borderRadius: 17, borderWidth: 1, borderColor: palette.line, overflow: "hidden" }}>
            {rows.map((row, index) => <View key={row.label} style={{ paddingHorizontal: 13, paddingVertical: 12, borderBottomWidth: index === rows.length - 1 ? 0 : 1, borderBottomColor: palette.line }}>
              <Text style={{ color: palette.gold, fontWeight: "800", fontSize: 12, textAlign: "right", marginBottom: 8 }}>{row.label}</Text>
              <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 10 }}>{compare.map((product) => <Text key={product.id} style={{ flex: 1, color: palette.ink, fontSize: 12, lineHeight: 19, textAlign: "center", writingDirection: "rtl" }}>{row.value(product)}</Text>)}</View>
            </View>)}
          </View>
        </>}
        <View style={{ height: 25 }} />
      </ScrollView>
    </ScreenContainer>
  );
}
