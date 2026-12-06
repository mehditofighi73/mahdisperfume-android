import { Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Notifications from "expo-notifications";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { ProductCard } from "@/components/product-card";
import { palette, styles } from "@/lib/brand";
import { useAppState } from "@/lib/app-state";
import type { StoreProduct } from "@/lib/store-api";
import { PersonalNoteInput } from "@/components/personal-note-input";

export default function SavedScreen() {
  const router = useRouter();
  const { favorites, compare, reminders, notes, displayName, setDisplayName, setPersonalNote, toggleFavorite, toggleCompare, removeReminder } = useAppState();
  const openProduct = (product: StoreProduct) => router.push({ pathname: "/product/[id]", params: { id: String(product.id) } });
  const cancelReminder = async (productId: number, notificationId?: string) => {
    if (notificationId && Platform.OS !== "web") await Notifications.cancelScheduledNotificationAsync(notificationId).catch(() => undefined);
    removeReminder(productId);
  };
  return (
    <ScreenContainer className="p-0">
      <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={{ paddingTop: 12, paddingBottom: 14, gap: 5 }}><Text style={styles.title}>علاقه‌مندی‌ها</Text><Text style={styles.subtitle}>فهرست انتخاب‌ها و یادآوری‌های خرید فقط روی همین دستگاه نگهداری می‌شود.</Text></View>
        <View style={{ backgroundColor: palette.paper, borderColor: palette.line, borderWidth: 1, borderRadius: 15, padding: 13, marginBottom: 18 }}>
          <Text style={{ color: palette.ink, fontWeight: "800", textAlign: "right", marginBottom: 7 }}>نام دلخواه برای پیام‌ها (اختیاری)</Text>
          <TextInput defaultValue={displayName} onEndEditing={(event) => setDisplayName(event.nativeEvent.text)} maxLength={32} placeholder="مثلاً مهدی" placeholderTextColor={palette.muted} returnKeyType="done" style={{ minHeight: 42, paddingHorizontal: 11, borderRadius: 10, backgroundColor: palette.cream, color: palette.ink, textAlign: "right", writingDirection: "rtl" }} />
        </View>
        <Text style={[styles.sectionTitle, { marginBottom: 12 }]}>عطرهای ذخیره‌شده ({favorites.length})</Text>
        {favorites.length === 0 ? <View style={{ backgroundColor: palette.paper, borderRadius: 18, borderColor: palette.line, borderWidth: 1, padding: 22, alignItems: "center", gap: 9, marginBottom: 24 }}><Ionicons name="heart-outline" size={28} color={palette.gold} /><Text style={styles.sectionTitle}>هنوز عطری ذخیره نکرده‌ای</Text><Text style={styles.subtitle}>از روی قلب هر محصول، آن را به این فهرست اضافه کن.</Text><Pressable onPress={() => router.push("/(tabs)/catalog")}><Text style={{ color: palette.gold, fontWeight: "800", marginTop: 5 }}>رفتن به فروشگاه</Text></Pressable></View> : <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", marginBottom: 16 }}>{favorites.map((product) => <View key={product.id} style={{ width: "48.4%", marginBottom: 12 }}><ProductCard fullWidth product={product} onPress={() => openProduct(product)} favorite compared={compare.some((item) => item.id === product.id)} onFavorite={() => toggleFavorite(product)} onCompare={() => toggleCompare(product)} /><PersonalNoteInput value={notes[String(product.id)] ?? ""} onSave={(note) => setPersonalNote(product.id, note)} /></View>)}</View>}
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 4, marginBottom: 12 }}><Text style={styles.sectionTitle}>یادآوری تمدید ({reminders.length})</Text><Ionicons name="notifications-outline" size={19} color={palette.gold} /></View>
        {reminders.length === 0 ? <View style={{ borderRadius: 15, borderWidth: 1, borderColor: palette.line, backgroundColor: palette.paper, padding: 15 }}><Text style={[styles.subtitle, { fontSize: 13 }]}>برای محصول دلخواهت یادآوری ۳۰، ۶۰ یا ۹۰ روزه تنظیم کن؛ اعلان روی همین گوشی زمان‌بندی می‌شود.</Text></View> : reminders.map((item) => <View key={item.productId} style={{ backgroundColor: palette.paper, borderRadius: 15, borderWidth: 1, borderColor: palette.line, padding: 14, marginBottom: 9, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}><Pressable onPress={() => void cancelReminder(item.productId, item.notificationId)} accessibilityLabel="حذف یادآوری" style={{ padding: 7 }}><Ionicons name="close-circle-outline" size={20} color={palette.muted} /></Pressable><View style={{ flex: 1, alignItems: "flex-end", gap: 4 }}><Text style={{ color: palette.ink, fontSize: 13, fontWeight: "800", textAlign: "right" }} numberOfLines={1}>{item.productName}</Text><Text style={{ color: palette.muted, fontSize: 11, textAlign: "right" }}>یادآوری در {new Date(item.dueAt).toLocaleDateString("fa-IR")}</Text>{item.message ? <Text style={{ color: palette.espresso, fontSize: 11, textAlign: "right" }} numberOfLines={2}>{item.message}</Text> : null}</View><Ionicons name="notifications" size={19} color={palette.gold} style={{ marginRight: 10 }} /></View>)}
        <View style={{ height: 24 }} />
      </ScrollView>
    </ScreenContainer>
  );
}
