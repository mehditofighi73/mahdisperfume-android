import { TextInput, View } from "react-native";
import { palette } from "@/lib/brand";

export function PersonalNoteInput({ value, onSave, placeholder = "یادداشت شخصی؛ مثلاً برای هدیه" }: { value: string; onSave: (value: string) => void; placeholder?: string }) {
  return (
    <View style={{ backgroundColor: palette.cream, borderColor: palette.line, borderWidth: 1, borderRadius: 10, paddingHorizontal: 8 }}>
      <TextInput
        key={value}
        defaultValue={value}
        onEndEditing={({ nativeEvent }) => onSave(nativeEvent.text)}
        placeholder={placeholder}
        placeholderTextColor={palette.muted}
        maxLength={120}
        multiline
        blurOnSubmit
        returnKeyType="done"
        accessibilityLabel="یادداشت شخصی عطر"
        style={{ minHeight: 38, maxHeight: 72, color: palette.ink, fontSize: 11, lineHeight: 17, textAlign: "right", writingDirection: "rtl", paddingVertical: 8 }}
      />
    </View>
  );
}
