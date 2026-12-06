import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Image, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { AndroidImportance } from "expo-notifications";
import * as Notifications from "expo-notifications";
import { ScreenContainer } from "@/components/screen-container";
import { palette, styles } from "@/lib/brand";
import { cleanDescription, getAttribute, getCachedProducts, getProduct, priceLabel } from "@/lib/store-api";
import type { StoreProduct } from "@/lib/store-api";
import { useAppState } from "@/lib/app-state";

const REMINDER_DAYS = [30, 60, 90];
const reminderDueAt = (days: number) => Date.now() + days * 24 * 60 * 60 * 1000;
const numericVolume = (value: string) => {
  const digits = value.replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit))).replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
  return Number(digits.match(/[0-9]+(?:[.,][0-9]+)?/)?.[0]?.replace(",", ".") ?? Number.NaN);
};

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const productId = Number(id);
  const { favorites, compare, reminders, displayName, toggleFavorite, toggleCompare, addReminder } = useAppState();
  const [product, setProduct] = useState<StoreProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [reminderOpen, setReminderOpen] = useState(false);
  const [reminderMessage, setReminderMessage] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let mounted = true;
    getProduct(productId).then((item) => mounted && setProduct(item)).catch(async () => {
      const cached = await getCachedProducts();
      if (mounted) setProduct(cached.find((item) => item.id === productId) ?? null);
    }).finally(() => mounted && setLoading(false));
    return () => { mounted = false; };
  }, [productId]);

  const image = product?.images?.[0];
  const volume = product ? getAttribute(product, "حجم") : [];
  const details = useMemo(() => product ? [
    ["جنسیت", getAttribute(product, "جنسیت").join("، ")],
    ["فصل", getAttribute(product, "فصل").join("، ")],
    ["طبع رایحه", getAttribute(product, "pa_nature").join("، ")],
    ["گروه بویایی", getAttribute(product, "گروه بویایی").join("، ")],
    ["برند", getAttribute(product, "برند").join("، ") || product.brands?.map((brand) => brand.name).join("، ") || ""],
  ].filter((row) => row[1]) : [], [product]);

  const scheduleReminder = async (days: number) => {
    if (!product) return;
    if (Platform.OS === "web") {
      setNotice("یادآوری محلی در نسخهٔ اندروید فعال می‌شود.");
      setReminderOpen(false);
      return;
    }
    try {
      const current = await Notifications.getPermissionsAsync();
      const permission = current.granted ? current : await Notifications.requestPermissionsAsync();
      if (!permission.granted) {
        setNotice("برای یادآوری، اجازهٔ اعلان را از تنظیمات گوشی فعال کن.");
        return;
      }
      if (Platform.OS === "android") {
        await Notifications.setNotificationChannelAsync("purchase-reminders", {
          name: "یادآوری خرید عطر",
          importance: AndroidImportance.DEFAULT,
        });
      }
      const dueAt = reminderDueAt(days);
      const customMessage = reminderMessage.trim().slice(0, 120);
      const greeting = displayName ? `${displayName}، ` : "";
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: `زمان یادآوری عطرته: ${product.name.split("|")[0].trim()}`,
          body: `${greeting}${customMessage || `شاید وقت تمدید ${product.name.split("|")[0].trim()} رسیده باشد.`}`,
          data: { productId: product.id },
        },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(dueAt), ...(Platform.OS === "android" ? { channelId: "purchase-reminders" } : {}) },
      });
      const previous = reminders.find((item) => item.productId === product.id);
      if (previous?.notificationId) await Notifications.cancelScheduledNotificationAsync(previous.notificationId).catch(() => undefined);
      addReminder({ productId: product.id, productName: product.name.split("|")[0].trim(), dueAt, notificationId, message: customMessage || undefined });
      setReminderOpen(false);
      setNotice(`یادآوری ${days} روزه برایت تنظیم شد.`);
    } catch {
      setNotice("فعلاً نتوانستم اعلان را زمان‌بندی کنم. تنظیمات اعلان گوشی را بررسی کن.");
    }
  };

  if (loading) return <ScreenContainer className="p-0"><View style={[styles.screen, { alignItems: "center", justifyContent: "center", gap: 10 }]}><ActivityIndicator color={palette.gold} /><Text style={styles.subtitle}>در حال دریافت مشخصات محصول…</Text></View></ScreenContainer>;
  if (!product) return <ScreenContainer className="p-0"><View style={[styles.screen, { padding: 24, justifyContent: "center", alignItems: "center", gap: 10 }]}><Ionicons name="cloud-offline-outline" size={34} color={palette.muted} /><Text style={styles.sectionTitle}>مشخصات کالا دریافت نشد</Text><Text style={styles.subtitle}>این محصول فعلاً در فهرست آفلاین نیست. دوباره آنلاین شو و از فروشگاه بازش کن.</Text><Pressable onPress={() => router.back()} style={styles.button}><Text style={styles.buttonText}>بازگشت</Text></Pressable></View></ScreenContainer>;

  const isFavorite = favorites.some((item) => item.id === product.id);
  const isCompared = compare.some((item) => item.id === product.id);
  const hasReminder = reminders.some((item) => item.productId === product.id);
  const smallestVolume = volume.map((label) => ({ label, size: numericVolume(label) })).filter((item) => Number.isFinite(item.size)).sort((a, b) => a.size - b.size)[0]?.label;
  const description = cleanDescription(product.short_description || product.description).slice(0, 1700);

  return (
    <ScreenContainer className="p-0">
      <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: 26 }} showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 9 }}><Pressable onPress={() => toggleFavorite(product)} style={{ width: 40, height: 40, borderRadius: 14, backgroundColor: palette.paper, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: palette.line }} accessibilityLabel={isFavorite ? "حذف از علاقه‌مندی" : "افزودن به علاقه‌مندی"}><Ionicons name={isFavorite ? "heart" : "heart-outline"} size={21} color={isFavorite ? palette.red : palette.ink} /></Pressable><Pressable onPress={() => router.back()} style={{ width: 40, height: 40, borderRadius: 14, backgroundColor: palette.paper, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: palette.line }} accessibilityLabel="بازگشت"><Ionicons name="arrow-forward" size={20} color={palette.ink} /></Pressable></View>
        {image?.src ? <Image source={{ uri: image.src }} style={{ width: "100%", height: 350, backgroundColor: palette.sand }} resizeMode="cover" /> : <View style={{ height: 300, backgroundColor: palette.sand, alignItems: "center", justifyContent: "center" }}><Ionicons name="flask-outline" size={54} color={palette.gold} /></View>}
        <View style={{ paddingHorizontal: 18, paddingTop: 18 }}>
          <Text style={{ color: palette.ink, fontSize: 22, lineHeight: 33, fontWeight: "900", textAlign: "right", writingDirection: "rtl" }}>{product.name.split("|")[0].trim()}</Text>
          {product.sku ? <Text style={{ color: palette.muted, fontSize: 11, marginTop: 5, textAlign: "right" }}>شناسهٔ محصول: {product.sku}</Text> : null}
          <Text style={{ color: palette.gold, fontSize: 18, fontWeight: "900", textAlign: "right", marginTop: 12, writingDirection: "rtl" }}>{priceLabel(product)}</Text>
          {product.has_options && <Text style={[styles.subtitle, { fontSize: 12, marginTop: 5 }]}>بازهٔ قیمت ممکن است با انتخاب حجم یا گزینهٔ محصول تغییر کند؛ قیمت نهایی در سایت نمایش داده می‌شود.</Text>}
          <View style={{ flexDirection: "row", gap: 9, marginTop: 16 }}>
            <Pressable onPress={() => router.push({ pathname: "/store-web", params: { mode: "product", url: product.permalink } })} style={[styles.button, { flex: 1, flexDirection: "row", gap: 8 }]}><Ionicons name="bag-handle-outline" color={palette.white} size={18} /><Text style={styles.buttonText}>{product.has_options ? "انتخاب حجم و خرید" : "خرید از فروشگاه"}</Text></Pressable>
            <Pressable onPress={() => toggleCompare(product)} style={[styles.ghostButton, { width: 54 }]} accessibilityLabel={isCompared ? "حذف از مقایسه" : "افزودن به مقایسه"}><Ionicons name={isCompared ? "checkmark-circle" : "git-compare-outline"} size={20} color={palette.gold} /></Pressable>
          </View>
          {volume.length > 0 && <View style={{ marginTop: 22 }}><Text style={styles.sectionTitle}>حجم‌های قابل انتخاب</Text><View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 }}>{volume.map((item) => <View key={item} style={styles.chip}><Text style={styles.chipText}>{item}</Text></View>)}</View>{smallestVolume ? <Text style={[styles.subtitle, { fontSize: 12, marginTop: 9, color: palette.espresso }]}>برای آشنایی اولیه با رایحه، اول حجم کم‌تر را بررسی کن: {smallestVolume}.</Text> : null}<Text style={[styles.subtitle, { fontSize: 11, marginTop: 6 }]}>برای انتخاب حجم، ظرف و قیمت نهایی به صفحهٔ رسمی کالا برو.</Text></View>}
          {details.length > 0 && <View style={{ marginTop: 24, backgroundColor: palette.paper, borderRadius: 16, borderWidth: 1, borderColor: palette.line, overflow: "hidden" }}>{details.map(([label, value], index) => <View key={label} style={{ paddingHorizontal: 13, paddingVertical: 12, borderBottomColor: palette.line, borderBottomWidth: index === details.length - 1 ? 0 : 1, flexDirection: "row", justifyContent: "space-between", gap: 12 }}><Text style={{ color: palette.ink, flex: 1, textAlign: "left", writingDirection: "rtl", fontSize: 13 }}>{value}</Text><Text style={{ color: palette.muted, fontSize: 12, fontWeight: "700" }}>{label}</Text></View>)}</View>}
          {!!description && <View style={{ marginTop: 22 }}><Text style={styles.sectionTitle}>دربارهٔ رایحه</Text><Text style={{ color: palette.espresso, fontSize: 13, lineHeight: 25, textAlign: "right", writingDirection: "rtl", marginTop: 8 }}>{description}</Text></View>}
          <Pressable onPress={() => { setReminderMessage(reminders.find((item) => item.productId === product.id)?.message ?? ""); setReminderOpen(true); }} style={[styles.ghostButton, { marginTop: 20, flexDirection: "row", gap: 8 }]}><Ionicons name={hasReminder ? "notifications" : "notifications-outline"} size={18} color={palette.gold} /><Text style={{ color: palette.ink, fontWeight: "800" }}>{hasReminder ? "تنظیم دوبارهٔ یادآوری" : "یادآوری تمدید عطر"}</Text></Pressable>
          {notice ? <Text style={{ color: palette.green, fontSize: 12, textAlign: "center", marginTop: 9 }}>{notice}</Text> : null}
          <Text style={{ color: palette.muted, fontSize: 11, lineHeight: 18, textAlign: "right", marginTop: 17, writingDirection: "rtl" }}>قیمت، موجودی و انتخاب‌های نهایی را پیش از پرداخت در خود وب‌سایت بررسی کن؛ فروشگاه رسمی مرجع ثبت سفارش است.</Text>
        </View>
      </ScrollView>
      <Modal visible={reminderOpen} transparent animationType="fade" onRequestClose={() => setReminderOpen(false)}>
        <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.42)", justifyContent: "center", padding: 22 }}>
          <View style={{ backgroundColor: palette.paper, borderRadius: 20, padding: 19, gap: 12 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}><Pressable onPress={() => setReminderOpen(false)}><Ionicons name="close" size={22} color={palette.muted} /></Pressable><Text style={styles.sectionTitle}>چه زمانی یادآوری کنم؟</Text></View>
            <Text style={styles.subtitle}>اعلان روی همین گوشی زمان‌بندی می‌شود و به حساب یا سفارش فروشگاه دسترسی ندارد.</Text>
            <TextInput value={reminderMessage} onChangeText={setReminderMessage} maxLength={120} placeholder="متن دلخواه یادآوری؛ اختیاری" placeholderTextColor={palette.muted} multiline style={{ minHeight: 64, maxHeight: 96, padding: 11, borderRadius: 12, borderWidth: 1, borderColor: palette.line, backgroundColor: palette.cream, color: palette.ink, textAlign: "right", writingDirection: "rtl" }} />
            {REMINDER_DAYS.map((days) => <Pressable key={days} onPress={() => void scheduleReminder(days)} style={{ borderRadius: 12, backgroundColor: "#F3EADF", paddingVertical: 13, paddingHorizontal: 14, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}><Ionicons name="chevron-back" size={18} color={palette.gold} /><Text style={{ color: palette.ink, fontWeight: "800" }}>{days} روز دیگر</Text></Pressable>)}
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}
