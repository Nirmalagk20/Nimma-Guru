import { Pressable, StyleSheet, Text, View } from "react-native";
import { palette, spacing, type } from "../constants/theme";

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.row}>
      <Text style={styles.title}>{title}</Text>
      {action ? (
        <Pressable onPress={onAction} hitSlop={8}>
          <Text style={styles.action}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingHorizontal: spacing.marginMobile,
    marginTop: spacing.stackMd,
    marginBottom: spacing.stackSm,
  },
  title: { ...type.headlineMd, color: palette.onBackground },
  action: { ...type.labelLg, color: palette.primary, textDecorationLine: "underline" },
});
