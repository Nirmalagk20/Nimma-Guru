import { Pressable, StyleSheet, Text, View } from "react-native";
import { palette, radius, shadow, spacing, type } from "../constants/theme";
import { Icon } from "./Icon";

export function AudioFAB({ label = "Listen", onPress }: { label?: string; onPress?: () => void }) {
  return (
    <View pointerEvents="box-none" style={styles.wrap}>
      <Pressable onPress={onPress} style={({ pressed }) => [styles.btn, pressed && { opacity: 0.85 }]}>
        <Icon name="volume_up" color={palette.onSecondary} size={22} />
        <Text style={styles.txt}>{label}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: "absolute", right: spacing.marginMobile, bottom: spacing.stackLg, zIndex: 10 },
  btn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: palette.secondary,
    paddingHorizontal: 20,
    height: spacing.touchTargetMin,
    borderRadius: radius.pill,
    ...shadow.floating,
  },
  txt: { ...type.labelLg, color: palette.onSecondary },
});
