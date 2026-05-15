import { StyleSheet, TextInput, View } from "react-native";
import { palette, radius, spacing, type } from "../constants/theme";
import { Icon } from "./Icon";

type Props = {
  value: string;
  onChangeText: (s: string) => void;
  placeholder?: string;
};

export function SearchInput({ value, onChangeText, placeholder = "Search" }: Props) {
  return (
    <View style={styles.wrap}>
      <Icon name="search" size={22} color={palette.onSurfaceVariant} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={palette.onSurfaceVariant}
        style={styles.input}
        returnKeyType="search"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    height: spacing.touchTargetMin,
    backgroundColor: palette.surfaceContainerLowest,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: palette.outlineVariant,
    marginHorizontal: spacing.marginMobile,
  },
  input: { flex: 1, ...type.bodyLg, fontSize: 16, color: palette.onSurface, padding: 0 },
});
