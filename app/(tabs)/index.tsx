import { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Image, Pressable, RefreshControl, ScrollView, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { ProductCard } from "@/components/product-card";
import { palette, styles } from "@/lib/brand";
import { getCachedProducts, getCategories, getProducts } from "@/lib/store-api";
import type { StoreCategory, StoreProduct } from "@/lib/store-api";
import { useAppState } from "@/lib/app-state";
import { recommendFromScentProfile } from "@/lib/scent-profile";

export default function HomeScreen() {
  const router = useRouter();
  const { favorites, compare, toggleFavorite, toggleCompare, scentProfile, displayName } = useAppState();
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [categories, setCategories] = useState<StoreCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [offline, setOffline] = useState(false);

  const load = useCallback(async () => {
    try {
      const [list, groups] = await Promise.all([getProducts({ perPage: 24, orderby: "popularity" }), getCategories().catch(() => [])]);
      setProducts(list.products);
      setCategories(groups.slice(0, 8));
      setOffline(false);
    } catch {
      const cached = await getCachedProducts();
      setProducts(cached);
      setOffline(cached.length > 0);
    } finally { setLoading(false); setRefreshing(false); }
  }, []);
  useEffect(() => {
    const timer = setTimeout(() => { void load(); }, 0);
    return () => clearTimeout(timer);
  }, [load]);
  const openProduct = (product: StoreProduct) => router.push({ pathname: "/product/[id]", params: { id: String(product.id) } });
  const openCatalog = (term?: string, category?: number) => router.push({ pathname: "/(tabs)/catalog", params: { ...(term ? { search: term } : {}), ...(category ? { category: String(category) } : {}) } });
  const submitSearch = () => openCatalog(search.trim() || undefined);
  const personalRecommendations = useMemo(() => recommendFromScentProfile(products, scentProfile, {
    onlyAvailable: true,
    excludeIds: [...favorites, ...compare].map((product) => product.id),
  }), [products, scentProfile, favorites, compare]);

  return (
    <ScreenContainer className="p-0">
      <ScrollView style={styles.screen} contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); void load(); }} tintColor={palette.gold} />} showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingTop: 10, paddingBottom: 18 }}>
          <Pressable onPress={() => router.push("/account")} style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: palette.paper, borderWidth: 1, borderColor: palette.line, alignItems: "center", justifyContent: "center" }} accessibilityLabel="پشتیبانی و حساب کاربری"><Ionicons name="person-outline" size={21} color={palette.ink} /></Pressable>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 9 }}><View style={{ alignItems: "flex-end" }}><Text style={{ color: palette.ink, fontSize: 16, fontWeight: "900" }}>عطریات مهدیس</Text><Text style={{ color: palette.muted, fontSize: 10 }}>رایحه‌ای برای امضای تو</Text></View><Image source={require("@/assets/images/icon.png")} style={{ width: 42, height: 42, borderRadius: 13 }} /></View>
        </View>
        <View style={{ backgroundColor: palette.ink, borderRadius: 24, padding: 20, marginBottom: 17, overflow: "hidden" }}>
          <View style={{ position: "absolute", right: -28, top: -34, width: 145, height: 145, borderRadius: 80, backgroundColor: "rgba(181,123,62,0.14)" }} />
          <Text style={{ color: palette.goldLight, fontSize: 12, fontWeight: "700", textAlign: "right", writingDirection: "rtl" }}>عطر تو، امضای توست</Text>
          <Text style={{ color: palette.white, fontSize: 24, lineHeight: 35, fontWeight: "900", textAlign: "right", writingDirection: "rtl", marginTop: 8 }}>رایحه‌ای پیدا کن{ "\n" }که با تو می‌ماند</Text>
          <Text style={{ color: "#DDD2C5", fontSize: 13, lineHeight: 22, textAlign: "right", writingDirection: "rtl", marginTop: 8, maxWidth: 275 }}>{displayName ? `${displayName}، انتخابت را با رایحه‌های هماهنگ با سلیقه‌ات شروع کن.` : "از میان عطرهای فروشگاه، انتخابت را با سلیقهٔ خودت شروع کن."}</Text>
          <View style={{ flexDirection: "row", gap: 8, marginTop: 16 }}>
            <Pressable onPress={() => router.push({ pathname: "/(tabs)/finder", params: { mode: "self" } })} accessibilityRole="button" style={{ flex: 1, minHeight: 44, backgroundColor: palette.gold, borderRadius: 12, paddingHorizontal: 8, paddingVertical: 10, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 }}>
              <Ionicons name="sparkles-outline" size={16} color={palette.white} />
              <Text style={{ color: palette.white, fontSize: 12, fontWeight: "800" }}>برای خودم</Text>
            </Pressable>
            <Pressable onPress={() => router.push({ pathname: "/(tabs)/finder", params: { mode: "gift" } })} accessibilityRole="button" style={{ flex: 1, minHeight: 44, backgroundColor: "#34251C", borderWidth: 1, borderColor: palette.goldLight, borderRadius: 12, paddingHorizontal: 8, paddingVertical: 10, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 }}>
              <Ionicons name="gift-outline" size={16} color={palette.goldLight} />
              <Text style={{ color: palette.goldLight, fontSize: 12, fontWeight: "800" }}>برای هدیه</Text>
            </Pressable>
          </View>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 9, backgroundColor: palette.paper, borderRadius: 15, borderWidth: 1, borderColor: palette.line, paddingHorizontal: 13, marginBottom: 17 }}>
          <Pressable onPress={submitSearch} style={{ paddingVertical: 13 }} accessibilityLabel="جست‌وجو"><Ionicons name="search" size={20} color={palette.gold} /></Pressable>
          <TextInput value={search} onChangeText={setSearch} onSubmitEditing={submitSearch} placeholder="نام عطر یا برند را جست‌وجو کن" placeholderTextColor="#9A8D82" returnKeyType="search" style={{ flex: 1, minHeight: 48, color: palette.ink, textAlign: "right", writingDirection: "rtl", fontSize: 13 }} />
        </View>
        {offline && <View style={{ padding: 10, borderRadius: 12, backgroundColor: "#F4E9D8", marginBottom: 14 }}><Text style={{ color: palette.espresso, textAlign: "right", writingDirection: "rtl", fontSize: 12 }}>نمایش آخرین فهرست ذخیره‌شده؛ برای قیمت و موجودی تازه دوباره متصل شو.</Text></View>}
        <View style={{ flexDirection: "row", gap: 10, marginBottom: 22 }}>
          <Pressable onPress={() => router.push("/(tabs)/compare")} style={{ flex: 1, padding: 13, borderRadius: 16, backgroundColor: palette.paper, borderWidth: 1, borderColor: palette.line, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7 }}><Ionicons name="git-compare-outline" size={18} color={palette.gold} /><Text style={{ color: palette.ink, fontSize: 12, fontWeight: "700" }}>مقایسهٔ عطرها</Text></Pressable>
          <Pressable onPress={() => router.push("/(tabs)/saved")} style={{ flex: 1, padding: 13, borderRadius: 16, backgroundColor: palette.paper, borderWidth: 1, borderColor: palette.line, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7 }}><Ionicons name="heart-outline" size={18} color={palette.gold} /><Text style={{ color: palette.ink, fontSize: 12, fontWeight: "700" }}>علاقه‌مندی‌ها</Text></Pressable>
        </View>
        {categories.length > 0 && <View style={{ marginBottom: 22 }}><View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 11 }}><Text onPress={() => openCatalog()} style={{ color: palette.gold, fontSize: 12, fontWeight: "700" }}>همهٔ دسته‌ها</Text><Text style={styles.sectionTitle}>دسته‌بندی‌ها</Text></View><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>{categories.map((category) => <Pressable key={category.id} onPress={() => openCatalog(undefined, category.id)} style={{ paddingHorizontal: 14, paddingVertical: 10, backgroundColor: palette.paper, borderWidth: 1, borderColor: palette.line, borderRadius: 18 }}><Text style={{ color: palette.ink, fontSize: 12, fontWeight: "700" }}>{category.name}</Text></Pressable>)}</ScrollView></View>}
        <View style={{ backgroundColor: "#F0E7DA", borderRadius: 15, paddingHorizontal: 13, paddingVertical: 12, marginBottom: 23, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 }}><Ionicons name="cube-outline" size={18} color={palette.gold} /><Text style={{ color: palette.espresso, fontSize: 12, fontWeight: "700", textAlign: "center", writingDirection: "rtl" }}>ارسال رایگان برای سفارش‌های بالای ۳ میلیون تومان</Text></View>
        {personalRecommendations.length > 0 && <View style={{ marginBottom: 18 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 5 }}><Text onPress={() => router.push("/(tabs)/finder")} style={{ color: palette.gold, fontSize: 12, fontWeight: "700" }}>به‌روزرسانی سلیقه</Text><Text style={styles.sectionTitle}>پیشنهاد ویژهٔ سلیقهٔ شما</Text></View>
          <Text style={[styles.subtitle, { fontSize: 11, marginBottom: 10 }]}>بر پایهٔ عطریاب، علاقه‌مندی‌ها و مقایسهٔ ذخیره‌شده روی این گوشی.</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" }}>{personalRecommendations.slice(0, 4).map(({ product, reasons }) => <ProductCard key={`personal-${product.id}`} product={product} onPress={() => openProduct(product)} favorite={favorites.some((item) => item.id === product.id)} compared={compare.some((item) => item.id === product.id)} onFavorite={() => toggleFavorite(product)} onCompare={() => toggleCompare(product)} recommendationReason={reasons.join(" · ")} />)}</View>
        </View>}
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}><Text onPress={() => openCatalog()} style={{ color: palette.gold, fontSize: 12, fontWeight: "700" }}>مشاهدهٔ فروشگاه</Text><Text style={styles.sectionTitle}>پیشنهادهای مهدیس</Text></View>
        {loading && products.length === 0 ? <View style={{ paddingVertical: 36, alignItems: "center", gap: 10 }}><ActivityIndicator color={palette.gold} /><Text style={styles.subtitle}>در حال دریافت رایحه‌ها از فروشگاه…</Text></View> : products.length === 0 ? <View style={{ paddingVertical: 26, alignItems: "center", gap: 8 }}><Ionicons name="cloud-offline-outline" size={30} color={palette.muted} /><Text style={styles.subtitle}>فروشگاه در دسترس نیست. اتصال را بررسی و دوباره تلاش کن.</Text><Pressable onPress={() => { setLoading(true); void load(); }}><Text style={{ color: palette.gold, fontWeight: "800" }}>تلاش دوباره</Text></Pressable></View> : <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" }}>{products.slice(0, 12).map((product) => <ProductCard key={product.id} product={product} onPress={() => openProduct(product)} favorite={favorites.some((item) => item.id === product.id)} compared={compare.some((item) => item.id === product.id)} onFavorite={() => toggleFavorite(product)} onCompare={() => toggleCompare(product)} />)}</View>}
        <Pressable onPress={() => openCatalog()} style={[styles.ghostButton, { marginTop: 5 }]}><Text style={{ color: palette.ink, fontWeight: "800" }}>دیدن همهٔ محصولات</Text></Pressable><View style={{ height: 22 }} />
      </ScrollView>
    </ScreenContainer>
  );
}
