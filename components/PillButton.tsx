import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from "react-native";
import { palette, radius, spacing, type as t } from "../constants/theme";
import { Icon } from "./Icon";

type Variant = "primary" | "secondary" | "ghost" | "danger";

type Props = {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  icon?: string;
  iconRight?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function PillButton({ label, onPress, variant = "primary", icon, iconRight, disabled, style }: Props) {
  const v = variantStyles[variant];
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.base, v.container, pressed && { opacity: 0.85 }, disabled && { opacity: 0.5 }, style]}
    >
      {icon ? <Icon name={icon} color={v.fg} size={20} /> : null}
      <Text style={[styles.label, { color: v.fg }]}>{label}</Text>
      {iconRight ? <Icon name={iconRight} color={v.fg} size={20} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    minHeight: spacing.touchTargetMin,
    paddingHorizontal: 24,
    borderRadius: radius.pill,
  },
  label: { ...t.labelLg },
});

const variantStyles: Record<Variant, { container: ViewStyle; fg: string }> = {
  primary: { container: { backgroundColor: palette.primary }, fg: palette.onPrimary },
  secondary: { container: { backgroundColor: palette.secondaryContainer }, fg: palette.onSecondaryContainer },
  ghost: {
    container: { backgroundColor: "transparent", borderWidth: 2, borderColor: palette.outlineVariant },
    fg: palette.primary,
  },
  danger: { container: { backgroundColor: palette.errorContainer }, fg: palette.onErrorContainer },
};
