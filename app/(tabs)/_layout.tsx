import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { palette } from "@/lib/brand";

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const bottomPadding = Platform.OS === "web" ? 8 : Math.max(insets.bottom, 8);
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: palette.gold,
      tabBarInactiveTintColor: palette.muted,
      tabBarLabelStyle: { fontSize: 10, fontWeight: "700", marginTop: 2 },
      tabBarStyle: { paddingTop: 7, paddingBottom: bottomPadding, height: 58 + bottomPadding, backgroundColor: palette.paper, borderTopColor: palette.line, borderTopWidth: 1, elevation: 8 },
    }}>
      <Tabs.Screen name="index" options={{ title: "خانه", tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" size={size} color={typeof color === "string" ? color : palette.gold} /> }} />
      <Tabs.Screen name="catalog" options={{ title: "فروشگاه", tabBarIcon: ({ color, size }) => <Ionicons name="storefront-outline" size={size} color={typeof color === "string" ? color : palette.gold} /> }} />
      <Tabs.Screen name="cart" options={{ title: "سبد خرید", tabBarIcon: ({ color, size }) => <Ionicons name="bag-handle-outline" size={size} color={typeof color === "string" ? color : palette.gold} /> }} />
      <Tabs.Screen name="finder" options={{ title: "عطریاب", tabBarIcon: ({ color, size }) => <Ionicons name="sparkles-outline" size={size} color={typeof color === "string" ? color : palette.gold} /> }} />
      <Tabs.Screen name="compare" options={{ title: "مقایسه", tabBarIcon: ({ color, size }) => <Ionicons name="git-compare-outline" size={size} color={typeof color === "string" ? color : palette.gold} /> }} />
      <Tabs.Screen name="saved" options={{ title: "علاقه‌مندی", tabBarIcon: ({ color, size }) => <Ionicons name="heart-outline" size={size} color={typeof color === "string" ? color : palette.gold} /> }} />
    </Tabs>
  );
}
