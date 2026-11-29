import { StyleSheet } from "react-native";

export const palette = {
  ink: "#211812",
  espresso: "#38271D",
  gold: "#B57B3E",
  goldLight: "#D7AD78",
  cream: "#F8F5EF",
  paper: "#FFFEFC",
  sand: "#EEE6DB",
  muted: "#83776D",
  line: "#E8E0D6",
  white: "#FFFFFF",
  green: "#36745A",
  red: "#B4493E",
};

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.cream },
  content: { paddingHorizontal: 18, paddingBottom: 28 },
  title: { color: palette.ink, fontSize: 24, fontWeight: "800", textAlign: "right", writingDirection: "rtl" },
  subtitle: { color: palette.muted, fontSize: 14, lineHeight: 23, textAlign: "right", writingDirection: "rtl" },
  sectionTitle: { color: palette.ink, fontSize: 19, fontWeight: "800", textAlign: "right", writingDirection: "rtl" },
  button: { minHeight: 48, borderRadius: 14, backgroundColor: palette.gold, alignItems: "center", justifyContent: "center", paddingHorizontal: 18 },
  buttonText: { color: palette.white, fontSize: 15, fontWeight: "800", textAlign: "center", writingDirection: "rtl" },
  ghostButton: { minHeight: 44, borderRadius: 14, borderWidth: 1, borderColor: palette.line, backgroundColor: palette.paper, alignItems: "center", justifyContent: "center", paddingHorizontal: 14 },
  chip: { minHeight: 38, borderRadius: 20, paddingHorizontal: 14, alignItems: "center", justifyContent: "center", backgroundColor: palette.paper, borderWidth: 1, borderColor: palette.line },
  chipSelected: { backgroundColor: palette.ink, borderColor: palette.ink },
  chipText: { color: palette.ink, fontSize: 13, fontWeight: "700", textAlign: "center", writingDirection: "rtl" },
  chipTextSelected: { color: palette.white },
});
