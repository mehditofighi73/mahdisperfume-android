import { Pressable, ScrollView, Text, View, Linking } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { palette, styles } from "@/lib/brand";
import { openStoreUrl } from "@/lib/navigation";

const supportOptions = [
  { key: "account", icon: "person-circle-outline" as const, label: "ورود به حساب و سفارش‌ها" },
  { key: "cart", icon: "bag-handle-outline" as const, label: "مشاهدهٔ سبد خرید" },
  { key: "mobile", icon: "call-outline" as const, label: "تماس: ۰۹۱۱۶۹۵۵۲۲۵" },
  { key: "landline", icon: "call-outline" as const, label: "تماس فروشگاه: ۰۱۳۳۴۷۲۳۷۲۵" },
  { key: "instagram", icon: "logo-instagram" as const, label: "اینستاگرام gallery_mahdiis" },
  { key: "website", icon: "storefront-outline" as const, label: "وب‌سایت رسمی عطریات مهدیس" },
];

export default function AccountScreen() {
  const router = useRouter();
  const openOption = (key: string) => {
    if (key === "account") {
      router.push({ pathname: "/store-web", params: { mode: "account" } });
    } else if (key === "cart") {
      router.push({ pathname: "/store-web", params: { mode: "cart" } });
    } else if (key === "mobile") {
      void Linking.openURL("tel:+989116955225");
    } else if (key === "landline") {
      void Linking.openURL("tel:+981334723725");
    } else if (key === "instagram") {
      void Linking.openURL("https://www.instagram.com/gallery_mahdiis/");
    } else if (key === "website") {
      void openStoreUrl("https://mahdisperfume.com");
    }
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <View style={{ paddingTop: 12, paddingBottom: 20, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Pressable onPress={() => router.back()} style={{ width: 40, height: 40, borderRadius: 13, backgroundColor: palette.paper, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: palette.line }}>
            <Ionicons name="arrow-forward" size={20} color={palette.ink} />
          </Pressable>
          <Text style={styles.title}>حساب و پشتیبانی</Text>
        </View>
        <View style={{ backgroundColor: palette.ink, borderRadius: 20, padding: 18, marginBottom: 18 }}>
          <Text style={{ color: palette.goldLight, fontSize: 12, textAlign: "right", fontWeight: "700" }}>عطریات مهدیس</Text>
          <Text style={{ color: palette.white, fontSize: 17, lineHeight: 28, fontWeight: "800", textAlign: "right", writingDirection: "rtl", marginTop: 7 }}>برای ورود و دیدن سفارش‌ها، وارد همان حساب فروشگاه شو.</Text>
          <Text style={{ color: "#D7C9BA", fontSize: 12, lineHeight: 21, textAlign: "right", writingDirection: "rtl", marginTop: 7 }}>ورود و روش تأیید حساب، طبق تنظیم فعلی فروشگاه، در صفحهٔ رسمی mahdisperfume.com انجام می‌شود؛ اطلاعات ورود در اپ ذخیره نمی‌شود.</Text>
        </View>
        <Text style={[styles.sectionTitle, { marginBottom: 10 }]}>حساب، سبد و ارتباط با مهدیس</Text>
        {supportOptions.map((item) => (
          <Pressable key={item.key} onPress={() => openOption(item.key)} style={{ minHeight: 56, backgroundColor: palette.paper, borderRadius: 15, borderWidth: 1, borderColor: palette.line, paddingHorizontal: 14, marginBottom: 9, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <Ionicons name="chevron-back" size={17} color={palette.muted} />
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <Text style={{ color: palette.ink, fontWeight: "700", fontSize: 13 }}>{item.label}</Text>
              <Ionicons name={item.icon} size={20} color={palette.gold} />
            </View>
          </Pressable>
        ))}
        <View style={{ backgroundColor: "#F0E7DA", padding: 14, borderRadius: 14, marginTop: 8 }}>
          <Text style={{ color: palette.espresso, fontSize: 12, lineHeight: 21, textAlign: "right", writingDirection: "rtl" }}>نشانی فروشگاه حضوری طبق اطلاعات سایت: گیلان، فومن، خیابان امام، جنب بانک تجارت. ساعت کاری و شرایط ارسال را پیش از مراجعه یا سفارش در وب‌سایت بررسی کن.</Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
