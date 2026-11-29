import { Pressable, ScrollView, Text, View, Linking } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { palette, styles } from "@/lib/brand";
import { openStoreUrl } from "@/lib/navigation";

const supportOptions = [
  { icon: "person-circle-outline" as const, label: "حساب کاربری و سفارش‌ها", action: () => openStoreUrl("https://mahdisperfume.com/my-account/") },
  { icon: "call-outline" as const, label: "تماس: ۰۹۱۱۶۹۵۵۲۲۵", action: () => Linking.openURL("tel:+989116955225") },
  { icon: "call-outline" as const, label: "تماس فروشگاه: ۰۱۳۳۴۷۲۳۷۲۵", action: () => Linking.openURL("tel:+981334723725") },
  { icon: "logo-instagram" as const, label: "اینستاگرام gallery_mahdiis", action: () => Linking.openURL("https://www.instagram.com/gallery_mahdiis/") },
  { icon: "storefront-outline" as const, label: "وب‌سایت رسمی عطریات مهدیس", action: () => openStoreUrl("https://mahdisperfume.com") },
];

export default function AccountScreen() {
  const router = useRouter();
  return (
    <ScreenContainer className="p-0">
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <View style={{ paddingTop: 12, paddingBottom: 20, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}><Pressable onPress={() => router.back()} style={{ width: 40, height: 40, borderRadius: 13, backgroundColor: palette.paper, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: palette.line }}><Ionicons name="arrow-forward" size={20} color={palette.ink} /></Pressable><Text style={styles.title}>حساب و پشتیبانی</Text></View>
        <View style={{ backgroundColor: palette.ink, borderRadius: 20, padding: 18, marginBottom: 18 }}><Text style={{ color: palette.goldLight, fontSize: 12, textAlign: "right", fontWeight: "700" }}>عطریات مهدیس</Text><Text style={{ color: palette.white, fontSize: 17, lineHeight: 28, fontWeight: "800", textAlign: "right", writingDirection: "rtl", marginTop: 7 }}>حساب، سفارش و پرداخت در فروشگاه رسمی امن می‌مانند.</Text><Text style={{ color: "#D7C9BA", fontSize: 12, lineHeight: 21, textAlign: "right", writingDirection: "rtl", marginTop: 7 }}>این اپ اطلاعات ورود یا سفارش را در فضای جداگانه ذخیره نمی‌کند.</Text></View>
        <Text style={[styles.sectionTitle, { marginBottom: 10 }]}>ارتباط با مهدیس</Text>
        {supportOptions.map((item) => <Pressable key={item.label} onPress={() => void item.action()} style={{ minHeight: 56, backgroundColor: palette.paper, borderRadius: 15, borderWidth: 1, borderColor: palette.line, paddingHorizontal: 14, marginBottom: 9, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}><Ionicons name="chevron-back" size={17} color={palette.muted} /><View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}><Text style={{ color: palette.ink, fontWeight: "700", fontSize: 13 }}>{item.label}</Text><Ionicons name={item.icon} size={20} color={palette.gold} /></View></Pressable>)}
        <View style={{ backgroundColor: "#F0E7DA", padding: 14, borderRadius: 14, marginTop: 8 }}><Text style={{ color: palette.espresso, fontSize: 12, lineHeight: 21, textAlign: "right", writingDirection: "rtl" }}>نشانی فروشگاه حضوری طبق اطلاعات سایت: گیلان، فومن، خیابان امام، جنب بانک تجارت. ساعت کاری و شرایط ارسال را پیش از مراجعه یا سفارش در وب‌سایت بررسی کن.</Text></View>
      </ScrollView>
    </ScreenContainer>
  );
}
