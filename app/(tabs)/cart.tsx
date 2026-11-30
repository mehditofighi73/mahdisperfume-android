import { Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { palette, styles } from "@/lib/brand";

export default function CartScreen() {
  const router = useRouter();
  const openStoreCart = () => router.push({ pathname: "/store-web", params: { mode: "cart" } });

  return (
    <ScreenContainer className="p-0">
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <View style={{ paddingTop: 12, paddingBottom: 20, alignItems: "flex-end" }}>
          <Text style={styles.title}>سبد خرید</Text>
          <Text style={styles.subtitle}>سبد شما از فروشگاه رسمی ووکامرس خوانده می‌شود.</Text>
        </View>
        <View style={{ backgroundColor: palette.paper, borderRadius: 20, borderWidth: 1, borderColor: palette.line, padding: 20, alignItems: "center", gap: 12 }}>
          <View style={{ width: 68, height: 68, borderRadius: 22, alignItems: "center", justifyContent: "center", backgroundColor: "#F0E7DA" }}>
            <Ionicons name="bag-handle-outline" size={32} color={palette.gold} />
          </View>
          <Text style={{ color: palette.ink, fontSize: 17, fontWeight: "900", textAlign: "center" }}>سبد خرید فروشگاه</Text>
          <Text style={{ color: palette.muted, fontSize: 12, lineHeight: 22, textAlign: "center", writingDirection: "rtl" }}>
            برای اینکه ورود به حساب، انتخاب حجم و کالاهای افزوده‌شده در یک نشست فروشگاه بمانند، سبد در همین پنجرهٔ داخلی از خود فروشگاه باز می‌شود.
          </Text>
          <Pressable onPress={openStoreCart} style={[styles.button, { alignSelf: "stretch", flexDirection: "row", gap: 8 }]}>
            <Ionicons name="open-outline" size={17} color={palette.white} />
            <Text style={styles.buttonText}>مشاهدهٔ اقلام سبد خرید</Text>
          </Pressable>
          <Pressable onPress={() => router.push("/(tabs)/catalog")} style={[styles.ghostButton, { alignSelf: "stretch"}]}>
            <Text style={{ color: palette.ink, fontWeight: "800" }}>ادامهٔ خرید از کاتالوگ اپ</Text>
          </Pressable>
        </View>
        <View style={{ backgroundColor: "#F0E7DA", padding: 14, borderRadius: 14, marginTop: 16 }}>
          <Text style={{ color: palette.espresso, fontSize: 11, lineHeight: 20, textAlign: "right", writingDirection: "rtl" }}>
            افزودن کالا و ورود به حساب در دامنهٔ mahdisperfume.com انجام می‌شود؛ اپ نسخهٔ جداگانه‌ای از سفارش‌ها یا اطلاعات پرداخت نگه نمی‌دارد.
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
