import { useMemo, useRef, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Switch, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { ProductCard } from "@/components/product-card";
import { palette, styles } from "@/lib/brand";
import {
  GIFT_MOOD_UNKNOWN,
  NO_GENDER_PREFERENCE,
  recommendPerfumes,
  type FinderMode,
} from "@/lib/perfume-finder";
import { getCachedProducts, getProducts } from "@/lib/store-api";
import type { StoreProduct } from "@/lib/store-api";
import { useAppState } from "@/lib/app-state";

const MOODS = ["شیرین", "خنک", "گلی", "چوبی", "مرکباتی"];
const GIFT_GENDERS = [NO_GENDER_PREFERENCE, "زنانه", "مردانه"];
const SEASONS = ["همهٔ فصل‌ها", "بهار و تابستان", "پاییز و زمستان"];
const BUDGETS = ["محدودیت ندارم", "زیر ۱ میلیون", "۱ تا ۳ میلیون", "بیش از ۳ میلیون"];
const PRODUCTS_PER_PAGE = 100;

const finderRequestKey = (mode: FinderMode, gender: string, mood: string, season: string, budget: string) =>
  [mode, gender, mood, season, budget].join("|");

type FinderExperienceProps = { mode: FinderMode; onModeChange: (mode: FinderMode) => void };

export default function FinderScreen() {
  const router = useRouter();
  const routeParams = useLocalSearchParams<{ mode?: string }>();
  const mode: FinderMode = routeParams.mode === "gift" ? "gift" : "self";
  return <FinderExperience key={mode} mode={mode} onModeChange={(nextMode) => router.setParams({ mode: nextMode })} />;
}

function FinderExperience({ mode, onModeChange }: FinderExperienceProps) {
  const router = useRouter();
  const { favorites, compare, toggleFavorite, toggleCompare, recordFinderPreferences } = useAppState();
  const [recipientGender, setRecipientGender] = useState(NO_GENDER_PREFERENCE);
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [offlineFallback, setOfflineFallback] = useState(false);
  const [catalogUnavailable, setCatalogUnavailable] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState("");
  const [step, setStep] = useState(0);
  const [mood, setMood] = useState("");
  const [season, setSeason] = useState("");
  const [budget, setBudget] = useState("");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const preferenceKeyRef = useRef("");
  const hasPreferences = Boolean(mood && season && budget);

  const resetResults = () => {
    setProducts([]);
    setPage(1);
    setTotalPages(1);
    setLoading(false);
    setLoadingMore(false);
    setOfflineFallback(false);
    setCatalogUnavailable(false);
    setLoadMoreError("");
  };

  const loadFirstPage = async (requestKey: string) => {
    resetResults();
    setLoading(true);
    try {
      const result = await getProducts({ page: 1, perPage: PRODUCTS_PER_PAGE, orderby: "popularity" });
      if (preferenceKeyRef.current !== requestKey) return;
      setProducts(result.products);
      setTotalPages(result.totalPages);
    } catch {
      const cached = await getCachedProducts();
      if (preferenceKeyRef.current !== requestKey) return;
      setProducts(cached);
      setTotalPages(1);
      setOfflineFallback(cached.length > 0);
      setCatalogUnavailable(cached.length === 0);
    } finally {
      if (preferenceKeyRef.current === requestKey) setLoading(false);
    }
  };

  const switchMode = (nextMode: FinderMode) => {
    if (nextMode !== mode) onModeChange(nextMode);
  };

  const recommendations = useMemo(
    () => hasPreferences
      ? recommendPerfumes(
          onlyAvailable ? products.filter((product) => product.is_in_stock === true) : products,
          { mode, recipientGender, mood, season, budget },
        )
      : [],
    [products, hasPreferences, mode, recipientGender, mood, season, budget, onlyAvailable],
  );

  const changeRecipientGender = (value: string) => {
    if (value === recipientGender) return;
    setRecipientGender(value);
    if (mode === "gift" && hasPreferences) {
      const requestKey = finderRequestKey(mode, value, mood, season, budget);
      preferenceKeyRef.current = requestKey;
      recordFinderPreferences({ mode, recipientGender: value, mood, season, budget });
      void loadFirstPage(requestKey);
    }
  };

  const loadMore = async () => {
    if (!hasPreferences || loadingMore || loading || offlineFallback || page >= totalPages) return;
    const requestKey = preferenceKeyRef.current;
    const nextPage = page + 1;
    setLoadingMore(true);
    setLoadMoreError("");
    try {
      const result = await getProducts({ page: nextPage, perPage: PRODUCTS_PER_PAGE, orderby: "popularity" });
      if (preferenceKeyRef.current !== requestKey) return;
      setProducts((current) => {
        const seen = new Set(current.map((product) => product.id));
        return [...current, ...result.products.filter((product) => !seen.has(product.id))];
      });
      setPage(nextPage);
      setTotalPages(result.totalPages);
    } catch {
      if (preferenceKeyRef.current === requestKey) {
        setLoadMoreError("این بخش از فروشگاه بارگیری نشد؛ دوباره تلاش کن.");
      }
    } finally {
      if (preferenceKeyRef.current === requestKey) setLoadingMore(false);
    }
  };

  const openProduct = (product: StoreProduct) => router.push({
    pathname: "/product/[id]",
    params: { id: String(product.id) },
  });

  const selected = [mood, season, budget][step];
  const moodChoices = mode === "gift" ? [...MOODS, GIFT_MOOD_UNKNOWN] : MOODS;
  const choices = [moodChoices, SEASONS, BUDGETS][step];
  const title = mode === "gift" ? [
    "چه حال‌وهوایی احتمالاً می‌پسندد؟",
    "بیشتر در چه فصلی استفاده می‌کند؟",
    "بودجهٔ شروع قیمت چقدر است؟",
  ][step] : [
    "چه حال‌وهوایی دوست داری؟",
    "بیشتر در چه فصلی استفاده می‌کنی؟",
    "حدود بودجه‌ات چقدر است؟",
  ][step];

  const choose = (value: string) => {
    if (step === 0) {
      preferenceKeyRef.current = finderRequestKey(mode, recipientGender, value, "", "");
      resetResults();
      setMood(value);
      setSeason("");
      setBudget("");
      setStep(1);
    } else if (step === 1) {
      preferenceKeyRef.current = finderRequestKey(mode, recipientGender, mood, value, "");
      resetResults();
      setSeason(value);
      setBudget("");
      setStep(2);
    } else {
      const requestKey = finderRequestKey(mode, recipientGender, mood, season, value);
      preferenceKeyRef.current = requestKey;
      setBudget(value);
      recordFinderPreferences({ mode, ...(mode === "gift" ? { recipientGender } : {}), mood, season, budget: value });
      void loadFirstPage(requestKey);
    }
  };

  const goBack = () => {
    if (step === 2) {
      preferenceKeyRef.current = finderRequestKey(mode, recipientGender, mood, season, "");
      resetResults();
      setBudget("");
    } else if (step === 1) {
      preferenceKeyRef.current = finderRequestKey(mode, recipientGender, mood, "", "");
      resetResults();
      setSeason("");
      setBudget("");
    }
    setStep(Math.max(step - 1, 0));
  };

  const startOver = () => {
    preferenceKeyRef.current = "";
    resetResults();
    setMood("");
    setSeason("");
    setBudget("");
    setRecipientGender(NO_GENDER_PREFERENCE);
    setStep(0);
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ paddingTop: 12, paddingBottom: 14 }}>
          <Text style={styles.title}>عطریاب مهدیس</Text>
          <Text style={styles.subtitle}>
            {mode === "gift"
              ? "برای کسی که دوستش داری، با چند نشانهٔ واقعی فروشگاه هدیه‌ای خوش‌بو پیدا کن."
              : "چند انتخاب کوتاه؛ پیشنهادها با نشانه‌های واقعی هر کالا توضیح داده می‌شوند."}
          </Text>
        </View>

        <View style={{ flexDirection: "row", gap: 9, marginBottom: 14 }}>
          <Pressable
            onPress={() => switchMode("self")}
            accessibilityRole="button"
            accessibilityState={{ selected: mode === "self" }}
            style={{ flex: 1, minHeight: 48, borderRadius: 14, backgroundColor: mode === "self" ? palette.ink : palette.paper, borderWidth: 1, borderColor: mode === "self" ? palette.ink : palette.line, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 7, paddingHorizontal: 8 }}
          >
            <Ionicons name="sparkles-outline" size={17} color={mode === "self" ? palette.goldLight : palette.gold} />
            <Text style={{ color: mode === "self" ? palette.white : palette.ink, fontSize: 12, fontWeight: "800" }}>برای خودم</Text>
          </Pressable>
          <Pressable
            onPress={() => switchMode("gift")}
            accessibilityRole="button"
            accessibilityState={{ selected: mode === "gift" }}
            style={{ flex: 1, minHeight: 48, borderRadius: 14, backgroundColor: mode === "gift" ? palette.ink : palette.paper, borderWidth: 1, borderColor: mode === "gift" ? palette.ink : palette.line, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 7, paddingHorizontal: 8 }}
          >
            <Ionicons name="gift-outline" size={17} color={mode === "gift" ? palette.goldLight : palette.gold} />
            <Text style={{ color: mode === "gift" ? palette.white : palette.ink, fontSize: 12, fontWeight: "800" }}>برای هدیه</Text>
          </Pressable>
        </View>

        {mode === "gift" && (
          <View style={{ backgroundColor: palette.paper, borderWidth: 1, borderColor: palette.line, borderRadius: 16, padding: 13, marginBottom: 14 }}>
            <Text style={{ color: palette.ink, fontSize: 13, fontWeight: "800", textAlign: "right", writingDirection: "rtl" }}>گروه هدیه‌گیرنده (اختیاری)</Text>
            <Text style={[styles.subtitle, { fontSize: 11, marginTop: 3, marginBottom: 10 }]}>«فرقی ندارد» پیش‌فرض است؛ محدودیت جنسیت فقط با انتخاب خودت و بر پایهٔ مشخصات ثبت‌شدهٔ عطر اعمال می‌شود.</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "flex-end", gap: 7 }}>
              {GIFT_GENDERS.map((gender) => {
                const selectedGender = recipientGender === gender;
                return (
                  <Pressable
                    key={gender}
                    onPress={() => changeRecipientGender(gender)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: selectedGender }}
                    style={[styles.chip, selectedGender && styles.chipSelected]}
                  >
                    <Text style={[styles.chipText, selectedGender && styles.chipTextSelected]}>{gender}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        <View style={{ backgroundColor: palette.paper, borderWidth: 1, borderColor: palette.line, borderRadius: 13, paddingHorizontal: 12, paddingVertical: 6, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
          <Text style={{ color: palette.ink, fontSize: 12, fontWeight: "700", textAlign: "right" }}>فقط کالاهای موجود</Text>
          <Switch value={onlyAvailable} onValueChange={setOnlyAvailable} trackColor={{ false: palette.line, true: palette.goldLight }} thumbColor={onlyAvailable ? palette.gold : palette.paper} accessibilityLabel="فقط کالاهای موجود" />
        </View>

        <View style={{ backgroundColor: palette.ink, borderRadius: 20, padding: 18, marginBottom: 18 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Text style={{ color: palette.goldLight, fontWeight: "800", fontSize: 12 }}>
              پرسش {Math.min(step + 1, 3)} از ۳
            </Text>
            <Ionicons name={mode === "gift" ? "gift-outline" : "sparkles"} color={palette.goldLight} size={20} />
          </View>
          <View style={{ height: 4, borderRadius: 4, backgroundColor: "#4C392C", marginTop: 11, marginBottom: 17 }}>
            <View style={{ width: `${((step + 1) / 3) * 100}%`, height: 4, borderRadius: 4, backgroundColor: palette.gold }} />
          </View>
          <Text style={{ color: palette.white, fontSize: 19, fontWeight: "800", textAlign: "right", writingDirection: "rtl", marginBottom: 13 }}>
            {title}
          </Text>
          <View style={{ gap: 8 }}>
            {choices.map((choice) => (
              <Pressable
                key={choice}
                onPress={() => choose(choice)}
                accessibilityRole="button"
                accessibilityState={{ selected: selected === choice }}
                style={{
                  backgroundColor: selected === choice ? palette.gold : "#34251C",
                  borderRadius: 12,
                  paddingHorizontal: 14,
                  paddingVertical: 12,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Ionicons
                  name={selected === choice ? "checkmark-circle" : "ellipse-outline"}
                  size={18}
                  color={selected === choice ? palette.white : "#B8A99A"}
                />
                <Text style={{ flex: 1, color: palette.white, textAlign: "right", writingDirection: "rtl", fontWeight: "700", fontSize: 13 }}>
                  {choice}
                </Text>
              </Pressable>
            ))}
          </View>
          {step > 0 && (
            <Pressable onPress={goBack} style={{ alignSelf: "flex-end", paddingTop: 13 }}>
              <Text style={{ color: palette.goldLight, fontWeight: "700" }}>بازگشت به پرسش قبل</Text>
            </Pressable>
          )}
        </View>

        {hasPreferences && (
          <View style={{ marginBottom: 13, alignItems: "flex-end" }}>
            <Text style={styles.sectionTitle}>{mode === "gift" ? "پیشنهادهای مناسب هدیه" : "پیشنهادهای تو"}</Text>
            <Text style={[styles.subtitle, { fontSize: 12 }]}>
              {mode === "gift"
                ? "از نشانه‌های رایحه، فصل، جنسیت ثبت‌شده و قیمت شروع محصولات فروشگاه"
                : "از اطلاعات رایحه، فصل و قیمت محصولات فروشگاه"}
            </Text>
            <Text style={[styles.subtitle, { fontSize: 11, marginTop: 4 }]}>برای صرفه‌جویی در اینترنت، هر بار یک صفحهٔ ۱۰۰‌تایی بررسی می‌شود.</Text>
          </View>
        )}

        {loading && (
          <View style={{ alignItems: "center", padding: 16, gap: 7 }}>
            <ActivityIndicator color={palette.gold} />
            <Text style={styles.subtitle}>در حال خواندن صفحهٔ اول محصولات فروشگاه…</Text>
          </View>
        )}

        {offlineFallback && (
          <Text style={[styles.subtitle, { marginBottom: 12, color: palette.espresso }]}>
            اتصال برقرار نشد؛ پیشنهادها از فهرست ذخیره‌شدهٔ قبلی هستند و همهٔ کالاها را پوشش نمی‌دهند.
          </Text>
        )}

        {catalogUnavailable && hasPreferences && !loading && (
          <View style={{ alignItems: "center", gap: 10, marginBottom: 14 }}>
            <Text style={styles.subtitle}>فهرست عطرها دریافت نشد؛ اتصال اینترنت را بررسی کن.</Text>
            <Pressable onPress={() => void loadFirstPage(preferenceKeyRef.current)} style={styles.ghostButton}>
              <Text style={{ color: palette.ink, fontWeight: "800" }}>تلاش دوباره</Text>
            </Pressable>
          </View>
        )}

        {hasPreferences && !loading && recommendations.length > 0 && (
          <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" }}>
            {recommendations.slice(0, 6).map(({ product, reasons }) => (
              <ProductCard
                key={product.id}
                product={product}
                onPress={() => openProduct(product)}
                favorite={favorites.some((item) => item.id === product.id)}
                compared={compare.some((item) => item.id === product.id)}
                onFavorite={() => toggleFavorite(product)}
                onCompare={() => toggleCompare(product)}
                recommendationReason={reasons.join(" · ")}
              />
            ))}
          </View>
        )}

        {hasPreferences && !loading && !catalogUnavailable && recommendations.length === 0 && (
          <Text style={[styles.subtitle, { marginBottom: 12 }]}>
            {mode === "gift" && mood === GIFT_MOOD_UNKNOWN && season === "همهٔ فصل‌ها" && recipientGender === NO_GENDER_PREFERENCE
              ? "برای اینکه پیشنهاد حدسی نسازیم، یک نشانه مثل سبک رایحه، فصل یا گروه هدیه‌گیرنده را انتخاب کن."
              : offlineFallback
                ? "در فهرست ذخیره‌شدهٔ قبلی تطبیق روشنی پیدا نشد."
                : page < totalPages
                  ? "در این صفحه تطبیق روشنی پیدا نشد؛ صفحه‌های بعدی را هم می‌توانی بررسی کنی."
                  : mode === "gift"
                    ? "تطبیق معتبری با این ترجیح‌ها پیدا نشد؛ فصل، سبک رایحه، گروه هدیه‌گیرنده یا بودجه را تغییر بده."
                    : "تطبیق روشنی پیدا نشد. حال‌وهوا یا فصل دیگری را انتخاب کن."}
          </Text>
        )}

        {hasPreferences && !loading && !offlineFallback && page < totalPages && (
          <Pressable
            onPress={() => void loadMore()}
            disabled={loadingMore}
            style={[styles.ghostButton, { marginTop: 4, marginBottom: 12, flexDirection: "row", gap: 8, opacity: loadingMore ? 0.65 : 1 }]}
          >
            {loadingMore
              ? <ActivityIndicator color={palette.gold} />
              : <Ionicons name="search-outline" size={17} color={palette.gold} />}
            <Text style={{ color: palette.ink, fontWeight: "800" }}>
              {loadingMore ? "در حال بررسی…" : `بررسی صفحهٔ بعدی (${page + 1} از ${totalPages})`}
            </Text>
          </Pressable>
        )}

        {!!loadMoreError && (
          <Text style={{ color: palette.red, fontSize: 12, textAlign: "center", marginBottom: 10 }}>
            {loadMoreError}
          </Text>
        )}

        {hasPreferences && (
          <Pressable onPress={startOver} style={[styles.ghostButton, { marginTop: 8 }]}>
            <Text style={{ color: palette.ink, fontWeight: "800" }}>شروع دوباره</Text>
          </Pressable>
        )}

        <View style={{ marginTop: 22, padding: 13, backgroundColor: "#F0E7DA", borderRadius: 14 }}>
          <Text style={{ color: palette.espresso, fontSize: 11, lineHeight: 18, textAlign: "right", writingDirection: "rtl" }}>
            {mode === "gift"
              ? "هدیه‌یاب با داده‌های ثبت‌شدهٔ هر کالا کار می‌کند، نه با حدس دربارهٔ سلیقهٔ گیرنده. فیلتر جنسیت فقط با انتخاب تو اعمال می‌شود؛ بودجه بر پایهٔ قیمت شروع محصول است و قیمت نهایی را در صفحهٔ رسمی کالا ببین."
              : "این پیشنهادگر محلی و توضیح‌پذیر است؛ هر عطر بر پایهٔ نشانه‌های متن، فصل‌های ثبت‌شده و بازهٔ قیمت رتبه‌بندی می‌شود. پیشنهادها تشخیص قطعی رایحه نیستند؛ مشخصات و قیمت نهایی را در صفحهٔ رسمی کالا بررسی کن."}
          </Text>
        </View>
        <View style={{ height: 22 }} />
      </ScrollView>
    </ScreenContainer>
  );
}
