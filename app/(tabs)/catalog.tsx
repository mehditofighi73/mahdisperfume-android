import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Alert, Modal, Pressable, RefreshControl, ScrollView, Switch, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { ProductCard } from "@/components/product-card";
import { palette, styles } from "@/lib/brand";
import { getAttributeTermOptions, getCachedProducts, getAllCategories, getProducts } from "@/lib/store-api";
import type { StoreCategory, StoreProduct, StoreTerm } from "@/lib/store-api";
import { useAppState } from "@/lib/app-state";

const FILTER_GROUPS = [
  { label: "جنسیت", taxonomy: "pa_gender" },
  { label: "برند", taxonomy: "pa_brand" },
  { label: "فصل", taxonomy: "pa_season" },
  { label: "طبع رایحه", taxonomy: "pa_nature" },
  { label: "گروه بویایی", taxonomy: "pa_olfactory-group" },
  { label: "نام عطار", taxonomy: "pa_perfumer-name" },
];
type AttributeFilter = { attribute: string; termId: number; termName: string };
type ActiveFilters = { category?: number; attributes: AttributeFilter[]; minPrice?: number; maxPrice?: number };
const normalizeDigits = (value: string) => value.replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit))).replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
const parseAmount = (value: string) => { const amount = Number(normalizeDigits(value).replace(/[^0-9]/g, "")); return amount > 0 ? amount : undefined; };

export default function CatalogScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ search?: string; category?: string }>();
  const { favorites, compare, toggleFavorite, toggleCompare } = useAppState();
  const initialSearch = typeof params.search === "string" ? params.search : "";
  const [search, setSearch] = useState(initialSearch);
  const [active, setActive] = useState<ActiveFilters>(() => ({ category: params.category ? Number(params.category) : undefined, attributes: [] }));
  const [categories, setCategories] = useState<StoreCategory[]>([]);
  const [optionMap, setOptionMap] = useState<Record<string, StoreTerm[]>>({});
  const [optionSearch, setOptionSearch] = useState("");
  const [filterReady, setFilterReady] = useState(false);
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [page, setPage] = useState(1);
  const pageRef = useRef(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterLoading, setFilterLoading] = useState(false);
  const [draftCategory, setDraftCategory] = useState<number | undefined>(active.category);
  const [draftAttributes, setDraftAttributes] = useState<AttributeFilter[]>([]);
  const [minText, setMinText] = useState("");
  const [maxText, setMaxText] = useState("");

  const load = useCallback(async (reset: boolean, searchTerm: string, filters: ActiveFilters) => {
    const nextPage = reset ? 1 : pageRef.current + 1;
    if (reset) { setLoading(true); setError(""); } else setLoadingMore(true);
    const skuSearch = /^[a-z0-9-]{2,}$/i.test(searchTerm.trim()) ? searchTerm.trim() : undefined;
    try {
      const result = await getProducts({
        page: nextPage,
        perPage: 24,
        search: skuSearch ? undefined : searchTerm,
        sku: skuSearch,
        category: filters.category,
        attributes: filters.attributes.map(({ attribute, termId }) => ({ attribute, termId })),
        attributeRelation: "and",
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice,
        orderby: "popularity",
      });
      setProducts((current) => reset ? result.products : [...current, ...result.products]);
      pageRef.current = nextPage;
      setPage(nextPage);
      setTotalPages(result.totalPages);
    } catch {
      if (reset) {
        const cached = await getCachedProducts();
        const term = searchTerm.trim().toLocaleLowerCase();
        const filtered = cached.filter((item) => {
          if (term && !item.name.toLocaleLowerCase().includes(term) && !item.sku?.toLocaleLowerCase().includes(term)) return false;
          if (filters.category && !item.categories.some((cat) => cat.id === filters.category)) return false;
          if (!filters.attributes.every((filter) => item.attributes?.find((attr) => attr.taxonomy === filter.attribute)?.terms?.some((t) => t.id === filter.termId))) return false;
          const price = Number(item.prices?.price || 0);
          if (filters.minPrice !== undefined && price < filters.minPrice) return false;
          if (filters.maxPrice !== undefined && price > filters.maxPrice) return false;
          return true;
        });
        setProducts(filtered);
        setError(cached.length ? "اتصال برقرار نشد؛ نتایج از آخرین کاتالوگ ذخیره‌شده هستند و ممکن است کامل نباشند." : "فروشگاه در دسترس نیست. اتصال را بررسی و دوباره تلاش کن.");
        pageRef.current = 1;
        setPage(1);
        setTotalPages(1);
      }
    } finally { setLoading(false); setLoadingMore(false); setRefreshing(false); }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void load(true, initialSearch, { category: params.category ? Number(params.category) : undefined, attributes: [] });
    }, 0);
    getAllCategories().then((all) => {
      setCategories(all.filter((category) => category.parent === 0 && category.count > 0));
    }).catch(() => undefined);
    return () => clearTimeout(timer);
  }, [initialSearch, load, params.category]);

  const openFilters = async () => {
    setDraftCategory(active.category);
    setDraftAttributes(active.attributes);
    setMinText(active.minPrice ? String(active.minPrice) : "");
    setMaxText(active.maxPrice ? String(active.maxPrice) : "");
    setOptionSearch("");
    setFilterOpen(true);
    if (filterReady || filterLoading) return;
    setFilterLoading(true);
    try {
      const options = await getAttributeTermOptions(FILTER_GROUPS.map((group) => group.taxonomy));
      setOptionMap(options);
    } catch {
      const cached = await getCachedProducts();
      const fallback: Record<string, StoreTerm[]> = {};
      for (const group of FILTER_GROUPS) {
        const terms = new Map<number, StoreTerm>();
        for (const product of cached) for (const attribute of product.attributes ?? []) {
          if (attribute.taxonomy !== group.taxonomy) continue;
          for (const term of attribute.terms ?? []) terms.set(term.id, term);
        }
        fallback[group.taxonomy] = [...terms.values()].sort((a, b) => a.name.localeCompare(b.name, "fa"));
      }
      setOptionMap(fallback);
    } finally { setFilterLoading(false); setFilterReady(true); }
  };

  const toggleAttribute = (attribute: string, termId: number, termName: string) => {
    setDraftAttributes((current) => current.some((item) => item.attribute === attribute && item.termId === termId)
      ? current.filter((item) => !(item.attribute === attribute && item.termId === termId))
      : [...current.filter((item) => item.attribute !== attribute), { attribute, termId, termName }]);
  };

  const applyFilters = () => {
    const minPrice = parseAmount(minText);
    const maxPrice = parseAmount(maxText);
    if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
      Alert.alert("بازهٔ قیمت", "حداقل قیمت نباید از حداکثر قیمت بیشتر باشد.");
      return;
    }
    const next = { category: draftCategory, attributes: draftAttributes, minPrice, maxPrice };
    setActive(next);
    setFilterOpen(false);
    void load(true, search, next);
  };

  const clearFilters = () => {
    const next: ActiveFilters = { attributes: [] };
    setActive(next);
    setDraftCategory(undefined);
    setDraftAttributes([]);
    setMinText("");
    setMaxText("");
    setFilterOpen(false);
    void load(true, search, next);
  };

  const chooseCategory = (category?: number) => {
    const next = { ...active, category };
    setActive(next);
    void load(true, search, next);
  };
  const submit = () => { void load(true, search, active); };
  const openProduct = (product: StoreProduct) => router.push({ pathname: "/product/[id]", params: { id: String(product.id) } });
  const activeCount = active.attributes.length + (active.category ? 1 : 0) + (active.minPrice !== undefined ? 1 : 0) + (active.maxPrice !== undefined ? 1 : 0);
  const visibleProducts = onlyAvailable ? products.filter((product) => product.is_in_stock === true) : products;

  return (
    <ScreenContainer className="p-0">
      <ScrollView style={styles.screen} contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); void load(true, search, active); }} tintColor={palette.gold} />} showsVerticalScrollIndicator={false}>
        <View style={{ paddingTop: 12, paddingBottom: 16, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}><Text style={styles.title}>فروشگاه</Text><View style={{ flexDirection: "row", alignItems: "center", gap: 7 }}><Ionicons name="sparkles-outline" color={palette.gold} size={19} /><Text style={{ color: palette.muted, fontSize: 12 }}>از سایت مهدیس</Text></View></View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: palette.paper, borderRadius: 14, borderWidth: 1, borderColor: palette.line, paddingHorizontal: 12, marginBottom: 10 }}>
          <Pressable onPress={submit} style={{ paddingVertical: 12 }} accessibilityLabel="جست‌وجو"><Ionicons name="search" size={20} color={palette.gold} /></Pressable>
          <TextInput value={search} onChangeText={setSearch} onSubmitEditing={submit} placeholder="نام عطر، برند یا SKU" placeholderTextColor="#9A8D82" returnKeyType="search" style={{ flex: 1, minHeight: 46, textAlign: "right", writingDirection: "rtl", color: palette.ink, fontSize: 14 }} />
          {!!search && <Pressable onPress={() => { setSearch(""); void load(true, "", active); }} accessibilityLabel="پاک‌کردن جست‌وجو"><Ionicons name="close-circle" size={19} color={palette.muted} /></Pressable>}
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          <Text style={{ color: palette.muted, fontSize: 11 }}>{activeCount ? `${activeCount} فیلتر فعال` : "فیلتر بر اساس ویژگی‌های فروشگاه"}</Text>
          <Pressable onPress={() => void openFilters()} style={{ flexDirection: "row", alignItems: "center", gap: 7, paddingHorizontal: 12, paddingVertical: 9, borderRadius: 12, backgroundColor: activeCount ? palette.ink : palette.paper, borderWidth: 1, borderColor: activeCount ? palette.ink : palette.line }}><Ionicons name="options-outline" size={17} color={activeCount ? palette.white : palette.gold} /><Text style={{ color: activeCount ? palette.white : palette.ink, fontWeight: "800", fontSize: 12 }}>فیلتر تخصصی</Text>{activeCount > 0 && <Text style={{ color: palette.goldLight, fontWeight: "800", fontSize: 11 }}>{activeCount}</Text>}</Pressable>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 14 }}>
          <Pressable onPress={() => chooseCategory(undefined)} style={[styles.chip, !active.category && styles.chipSelected]}><Text style={[styles.chipText, !active.category && styles.chipTextSelected]}>همه</Text></Pressable>
          {categories.slice(0, 14).map((category) => <Pressable key={category.id} onPress={() => chooseCategory(category.id)} style={[styles.chip, active.category === category.id && styles.chipSelected]}><Text style={[styles.chipText, active.category === category.id && styles.chipTextSelected]}>{category.name}</Text></Pressable>)}
        </ScrollView>
        <View style={{ backgroundColor: palette.paper, borderWidth: 1, borderColor: palette.line, borderRadius: 13, paddingHorizontal: 12, paddingVertical: 6, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          <Text style={{ color: palette.ink, fontSize: 12, fontWeight: "700", textAlign: "right" }}>فقط کالاهای موجود</Text>
          <Switch value={onlyAvailable} onValueChange={setOnlyAvailable} trackColor={{ false: palette.line, true: palette.goldLight }} thumbColor={onlyAvailable ? palette.gold : palette.paper} accessibilityLabel="فقط کالاهای موجود" />
        </View>
        {!!error && <View style={{ padding: 11, borderRadius: 12, backgroundColor: "#F2E5D4", marginBottom: 12 }}><Text style={{ color: palette.espresso, textAlign: "right", writingDirection: "rtl", fontSize: 12 }}>{error}</Text></View>}
        {loading && products.length === 0 ? <View style={{ paddingVertical: 40, alignItems: "center", gap: 10 }}><ActivityIndicator color={palette.gold} /><Text style={styles.subtitle}>در حال بارگذاری محصولات…</Text></View> : visibleProducts.length === 0 ? <View style={{ paddingVertical: 48, alignItems: "center", gap: 9 }}><Ionicons name="search-outline" size={32} color={palette.muted} /><Text style={styles.sectionTitle}>{onlyAvailable && products.length ? "در این صفحه کالای موجودی نیست" : "محصولی پیدا نشد"}</Text><Text style={styles.subtitle}>{onlyAvailable && products.length ? "صفحهٔ بعد را هم بررسی کن یا فیلتر موجودی را خاموش کن." : "نام عطر یا فیلتر دیگری را امتحان کن."}</Text><Pressable onPress={clearFilters} style={{ padding: 10 }}><Text style={{ color: palette.gold, fontWeight: "800" }}>پاک‌کردن فیلترها</Text></Pressable></View> : <>
          <Text style={{ color: palette.muted, fontSize: 12, textAlign: "right", marginBottom: 10 }}>{visibleProducts.length} محصول در این فهرست</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" }}>{visibleProducts.map((product) => <ProductCard key={product.id} product={product} onPress={() => openProduct(product)} favorite={favorites.some((item) => item.id === product.id)} compared={compare.some((item) => item.id === product.id)} onFavorite={() => toggleFavorite(product)} onCompare={() => toggleCompare(product)} />)}</View>
          {page < totalPages && <Pressable onPress={() => void load(false, search, active)} style={[styles.ghostButton, { marginTop: 4, marginBottom: 20 }]}>{loadingMore ? <ActivityIndicator color={palette.gold} /> : <Text style={{ color: palette.ink, fontWeight: "800" }}>نمایش محصولات بیشتر</Text>}</Pressable>}
        </>}
      </ScrollView>

      <Modal visible={filterOpen} transparent animationType="slide" onRequestClose={() => setFilterOpen(false)}>
        <View style={{ flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.42)" }}>
          <View style={{ maxHeight: "90%", backgroundColor: palette.cream, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingTop: 18, paddingHorizontal: 18, paddingBottom: 20 }}>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingBottom: 14 }}><Pressable onPress={() => setFilterOpen(false)} style={{ padding: 6 }}><Ionicons name="close" size={22} color={palette.ink} /></Pressable><View style={{ alignItems: "flex-end" }}><Text style={styles.sectionTitle}>فیلتر تخصصی</Text><Text style={{ color: palette.muted, fontSize: 11, marginTop: 3 }}>گزینه‌ها از ویژگی‌های ثبت‌شدهٔ فروشگاه می‌آیند.</Text></View></View>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <TextInput value={optionSearch} onChangeText={setOptionSearch} placeholder="جست‌وجو بین برند، عطار و گزینه‌ها" placeholderTextColor="#9A8D82" style={{ backgroundColor: palette.paper, borderColor: palette.line, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, minHeight: 44, textAlign: "right", writingDirection: "rtl", color: palette.ink, marginBottom: 16 }} />
              {FILTER_GROUPS.map((group) => { const terms = (optionMap[group.taxonomy] ?? []).filter((term) => term.name.toLocaleLowerCase().includes(optionSearch.trim().toLocaleLowerCase())); return <View key={group.taxonomy} style={{ marginBottom: 15 }}><Text style={{ color: palette.ink, textAlign: "right", fontWeight: "800", marginBottom: 8 }}>{group.label}</Text>{filterLoading ? <ActivityIndicator color={palette.gold} /> : <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "flex-end", gap: 7 }}>{terms.map((term) => { const chosen = draftAttributes.some((item) => item.attribute === group.taxonomy && item.termId === term.id); return <Pressable key={term.id} onPress={() => toggleAttribute(group.taxonomy, term.id, term.name)} style={[styles.chip, chosen && styles.chipSelected]}><Text style={[styles.chipText, chosen && styles.chipTextSelected]}>{term.name}</Text></Pressable>; })}{!filterLoading && !terms.length && <Text style={{ color: palette.muted, fontSize: 11 }}>{optionMap[group.taxonomy]?.length ? "گزینهٔ منطبق پیدا نشد." : "برای این ویژگی گزینه‌ای دریافت نشد."}</Text>}</View>}</View>; })}
              <Text style={{ color: palette.ink, textAlign: "right", fontWeight: "800", marginBottom: 8 }}>بازهٔ قیمت (تومان)</Text>
              <View style={{ flexDirection: "row", gap: 9, marginBottom: 22 }}><TextInput value={maxText} onChangeText={setMaxText} keyboardType="number-pad" placeholder="تا قیمت" placeholderTextColor="#9A8D82" style={{ flex: 1, backgroundColor: palette.paper, borderColor: palette.line, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, minHeight: 46, textAlign: "right", color: palette.ink }} /><TextInput value={minText} onChangeText={setMinText} keyboardType="number-pad" placeholder="از قیمت" placeholderTextColor="#9A8D82" style={{ flex: 1, backgroundColor: palette.paper, borderColor: palette.line, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, minHeight: 46, textAlign: "right", color: palette.ink }} /></View>
            </ScrollView>
            <View style={{ flexDirection: "row", gap: 9, paddingTop: 12 }}><Pressable onPress={clearFilters} style={[styles.ghostButton, { flex: 1 }]}><Text style={{ color: palette.ink, fontWeight: "800" }}>پاک‌کردن</Text></Pressable><Pressable onPress={applyFilters} style={[styles.button, { flex: 1 }]}><Text style={styles.buttonText}>اعمال فیلترها</Text></Pressable></View>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}
