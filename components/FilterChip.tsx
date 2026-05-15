import { Pressable, StyleSheet, Text } from "react-native";
import { palette, radius, type } from "../constants/theme";

export function FilterChip({ label, active, onPress }: { label: string; active?: boolean; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && styles.active]}>
      <Text style={[styles.txt, active && styles.txtActive]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 18,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: palette.surfaceContainerHigh,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: palette.outlineVariant,
  },
  active: { backgroundColor: palette.primaryContainer, borderColor: palette.primary },
  txt: { ...type.labelMd, color: palette.onSurfaceVariant },
  txtActive: { color: palette.onPrimary, fontWeight: "700" },
});
