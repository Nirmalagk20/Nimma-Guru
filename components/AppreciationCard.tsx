import { StyleSheet, Text, View } from "react-native";
import { palette, radius, shadow, type } from "../constants/theme";
import { Icon } from "./Icon";

type Props = {
  studentName?: string | null;
  message: string;
  rating?: number | null;
  guruName?: string | null;
};

export function AppreciationCard({ studentName, message, rating, guruName }: Props) {
  return (
    <View style={styles.card}>
      <Icon name="favorite" size={20} color={palette.secondaryContainer} />
      <Text style={styles.msg} numberOfLines={4}>
        “{message}”
      </Text>
      <View style={styles.foot}>
        <Text style={styles.from}>— {studentName ?? "Student"}</Text>
        {guruName ? <Text style={styles.to}>to {guruName}</Text> : null}
        {rating ? (
          <View style={styles.stars}>
            {Array.from({ length: 5 }).map((_, i) => (
              <Icon key={i} name="star" size={14} color={i < rating ? palette.secondaryContainer : palette.outlineVariant} />
            ))}
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 260,
    padding: 16,
    backgroundColor: palette.surfaceContainerLowest,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    gap: 10,
    ...shadow.card,
  },
  msg: { ...type.bodyMd, color: palette.onSurface, fontStyle: "italic" },
  foot: { gap: 4 },
  from: { ...type.labelLg, color: palette.primary },
  to: { ...type.labelMd, color: palette.onSurfaceVariant },
  stars: { flexDirection: "row", gap: 2, marginTop: 4 },
});
