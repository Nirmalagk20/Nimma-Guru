import { Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { palette, radius, shadow, spacing, type } from "../constants/theme";
import { Icon } from "./Icon";

type Props = {
  name: string;
  village?: string | null;
  avatarUrl?: string | null;
  skills?: string[];
  yearsExperience?: number;
  onPress?: () => void;
  compact?: boolean;
};

const FALLBACK =
  "https://ui-avatars.com/api/?background=0a6136&color=fff&size=256&name=Guru";

export function MentorCard({ name, village, avatarUrl, skills = [], yearsExperience, onPress, compact }: Props) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, compact && styles.compact, pressed && { opacity: 0.9 }]}>
      <Image
        source={{ uri: avatarUrl ?? FALLBACK }}
        style={compact ? styles.avatarCompact : styles.avatar}
        contentFit="cover"
        transition={150}
      />
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={styles.name} numberOfLines={1}>
          {name}
        </Text>
        {village ? (
          <View style={styles.row}>
            <Icon name="location_on" size={14} color={palette.onSurfaceVariant} />
            <Text style={styles.meta} numberOfLines={1}>
              {village}
            </Text>
          </View>
        ) : null}
        {yearsExperience ? (
          <View style={styles.row}>
            <Icon name="verified" size={14} color={palette.secondary} />
            <Text style={styles.meta}>{yearsExperience}+ yrs experience</Text>
          </View>
        ) : null}
        {skills.length ? (
          <View style={styles.skillRow}>
            {skills.slice(0, 3).map((s) => (
              <View key={s} style={styles.skillPill}>
                <Text style={styles.skillTxt}>{s}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>
      <Icon name="chevron_right" color={palette.outline} size={24} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.gutter,
    backgroundColor: palette.surfaceContainerLowest,
    padding: 16,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    ...shadow.card,
  },
  compact: { padding: 12 },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: palette.primaryContainer },
  avatarCompact: { width: 48, height: 48, borderRadius: 24, backgroundColor: palette.primaryContainer },
  name: { ...type.headlineMd, color: palette.primary, fontSize: 18 },
  row: { flexDirection: "row", alignItems: "center", gap: 4 },
  meta: { ...type.bodyMd, fontSize: 13, color: palette.onSurfaceVariant },
  skillRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 4 },
  skillPill: { backgroundColor: palette.secondaryFixed, paddingHorizontal: 10, paddingVertical: 3, borderRadius: radius.pill },
  skillTxt: { ...type.labelMd, fontSize: 12, color: palette.onSecondaryFixedVariant },
});
