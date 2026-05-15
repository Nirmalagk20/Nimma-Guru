import { Pressable, StyleSheet, Text, View } from "react-native";
import { palette, spacing, type } from "../constants/theme";
import { Icon } from "./Icon";

type Props = {
  title?: string;
  onMenu?: () => void;
  onBack?: () => void;
  onVoice?: () => void;
  right?: React.ReactNode;
};

export function AppHeader({ title = "Nimma Guru", onMenu, onBack, onVoice, right }: Props) {
  return (
    <View style={styles.row}>
      {onBack ? (
        <Pressable onPress={onBack} hitSlop={12} style={styles.iconBtn}>
          <Icon name="arrow_back" color={palette.onSurfaceVariant} size={28} />
        </Pressable>
      ) : (
        <Pressable onPress={onMenu} hitSlop={12} style={styles.iconBtn}>
          <Icon name="menu" color={palette.onSurfaceVariant} size={28} />
        </Pressable>
      )}
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      {right ?? (
        <Pressable onPress={onVoice} hitSlop={12} style={styles.iconBtn}>
          <Icon name="record_voice_over" color={palette.secondary} size={28} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.marginMobile,
    paddingVertical: spacing.gutter,
    backgroundColor: palette.background,
  },
  title: { ...type.headlineMd, color: palette.primary, flex: 1, textAlign: "center" },
  iconBtn: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
});
