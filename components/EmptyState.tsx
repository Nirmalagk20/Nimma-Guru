import { StyleSheet, Text, View } from "react-native";
import { palette, spacing, type } from "../constants/theme";
import { Icon } from "./Icon";

export function EmptyState({ icon = "info", title, sub }: { icon?: string; title: string; sub?: string }) {
  return (
    <View style={styles.box}>
      <Icon name={icon} size={48} color={palette.outline} />
      <Text style={styles.title}>{title}</Text>
      {sub ? <Text style={styles.sub}>{sub}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: "center", justifyContent: "center", padding: spacing.stackLg, gap: 8 },
  title: { ...type.headlineMd, color: palette.onSurfaceVariant, textAlign: "center" },
  sub: { ...type.bodyMd, color: palette.onSurfaceVariant, textAlign: "center" },
});
