import { Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { palette, radius, shadow, spacing, type } from "../constants/theme";
import { Icon } from "./Icon";

type Props = {
  title: string;
  guruName?: string | null;
  location?: string | null;
  scheduledAt: string;
  category?: string | null;
  heroImageUrl?: string | null;
  attendeeCount?: number;
  onPress?: () => void;
};

function formatWhen(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString(undefined, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

export function ClassCard({ title, guruName, location, scheduledAt, category, heroImageUrl, onPress }: Props) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && { opacity: 0.92 }]}>
      {heroImageUrl ? (
        <Image source={{ uri: heroImageUrl }} style={styles.hero} contentFit="cover" transition={150} />
      ) : (
        <View style={[styles.hero, { backgroundColor: palette.primaryContainer, alignItems: "center", justifyContent: "center" }]}>
          <Icon name="groups" size={40} color={palette.onPrimaryContainer} />
        </View>
      )}
      {category ? (
        <View style={styles.badge}>
          <Text style={styles.badgeTxt}>{category}</Text>
        </View>
      ) : null}
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>
        {guruName ? (
          <View style={styles.row}>
            <Icon name="person" size={14} color={palette.onSurfaceVariant} />
            <Text style={styles.meta}>{guruName}</Text>
          </View>
        ) : null}
        {location ? (
          <View style={styles.row}>
            <Icon name="location_on" size={14} color={palette.onSurfaceVariant} />
            <Text style={styles.meta} numberOfLines={1}>
              {location}
            </Text>
          </View>
        ) : null}
        <View style={styles.row}>
          <Icon name="calendar_today" size={14} color={palette.onSurfaceVariant} />
          <Text style={styles.meta}>{formatWhen(scheduledAt)}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: palette.surfaceContainerLowest,
    borderRadius: radius.xl,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    ...shadow.card,
  },
  hero: { width: "100%", height: 160 },
  badge: {
    position: "absolute",
    top: spacing.stackSm,
    left: spacing.stackSm,
    backgroundColor: palette.secondaryContainer,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  badgeTxt: { ...type.labelMd, color: palette.onSecondaryContainer, fontWeight: "700" },
  body: { padding: 16, gap: 4 },
  title: { ...type.headlineMd, color: palette.primary, fontSize: 18 },
  row: { flexDirection: "row", alignItems: "center", gap: 6 },
  meta: { ...type.bodyMd, fontSize: 13, color: palette.onSurfaceVariant },
});
