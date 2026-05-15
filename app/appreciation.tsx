import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Icon } from "../components/Icon";
import { PillButton } from "../components/PillButton";
import { palette, radius, shadow, spacing, type } from "../constants/theme";
import { useAuth } from "../lib/auth";
import { useT } from "../lib/i18n";
import { supabase, type Guru, type Profile } from "../lib/supabase";

type FullGuru = Guru & { profile?: Profile };

export default function Appreciation() {
  const t = useT();
  const { guruId } = useLocalSearchParams<{ guruId?: string }>();
  const { session, profile } = useAuth();
  const [gurus, setGurus] = useState<FullGuru[]>([]);
  const [selected, setSelected] = useState<string | undefined>(guruId);
  const [message, setMessage] = useState("");
  const [rating, setRating] = useState(5);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data } = await supabase
      .from("gurus")
      .select("*, profile:profiles!gurus_id_fkey(*)")
      .order("appreciation_count", { ascending: false });
    const list = (data as FullGuru[]) ?? [];
    setGurus(list);
    if (!selected && list.length) setSelected(list[0].id);
  }, [selected]);

  useEffect(() => {
    void load();
  }, [load]);

  const target = useMemo(() => gurus.find((g) => g.id === selected), [gurus, selected]);

  async function send() {
    if (!session) {
      Alert.alert(t("common.sign_in_required"), t("guru.sign_in_to_thank"));
      return;
    }
    if (!selected || !message.trim()) {
      Alert.alert(t("common.missing_info"), t("appreciation.missing_pick_message"));
      return;
    }
    setBusy(true);
    const { error } = await supabase.from("appreciations").insert({
      guru_id: selected,
      student_id: session.user.id,
      message: message.trim(),
      rating,
    });
    setBusy(false);
    if (error) {
      Alert.alert(t("appreciation.could_not_send"), error.message);
      return;
    }
    Alert.alert(t("common.sent_with_love"), t("common.send_thanks_msg"));
    router.back();
  }

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[palette.primaryFixed + "55", palette.secondaryFixed + "55"]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
        <View style={styles.header}>
          <Pressable hitSlop={12} onPress={() => router.back()} style={styles.iconBtn}>
            <Icon name="close" color={palette.onSurface} />
          </Pressable>
          <Text style={styles.title}>{t("appreciation.title")}</Text>
          <View style={{ width: 44 }} />
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{ flex: 1 }}
        >
          <ScrollView contentContainerStyle={{ padding: spacing.marginMobile, gap: spacing.stackMd, paddingBottom: 140 }}>
            <Text style={styles.sub}>{t("appreciation.sub")}</Text>

            <Text style={styles.label}>{t("appreciation.to_which_guru")}</Text>
            <View style={styles.guruRow}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
                {gurus.map((g) => {
                  const active = g.id === selected;
                  return (
                    <Pressable key={g.id} onPress={() => setSelected(g.id)} style={[styles.guruChip, active && styles.guruChipActive]}>
                      <Text style={[styles.guruChipTxt, active && styles.guruChipTxtActive]} numberOfLines={1}>
                        {g.profile?.full_name ?? "Guru"}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            <Text style={styles.label}>{t("appreciation.your_message")}</Text>
            <TextInput
              value={message}
              onChangeText={setMessage}
              placeholder={t("appreciation.placeholder")}
              placeholderTextColor={palette.outline}
              multiline
              numberOfLines={4}
              style={styles.textarea}
            />

            <Text style={styles.label}>{t("appreciation.rate")}</Text>
            <View style={{ flexDirection: "row", gap: 8 }}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Pressable key={n} onPress={() => setRating(n)} hitSlop={6}>
                  <Icon name="star" size={36} color={n <= rating ? palette.secondaryContainer : palette.outlineVariant} />
                </Pressable>
              ))}
            </View>

            <View style={styles.previewCard}>
              <View style={styles.stamp}>
                <Icon name="stars" size={20} color={palette.secondary} />
                <Text style={styles.stampTxt}>GURU</Text>
              </View>
              <Text style={styles.fromLine}>{t("appreciation.from")}</Text>
              <Text style={styles.toLine}>{t("appreciation.to")} {target?.profile?.full_name ?? "—"}</Text>
              <View style={styles.divider} />
              <Text style={styles.previewMsg}>
                “{message || t("appreciation.placeholder")}”
              </Text>
              <Text style={styles.signoff}>— {profile?.full_name ?? "Student"}</Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>

        <View style={styles.footer}>
          <PillButton label={t("appreciation.send_with_love")} icon="favorite" onPress={send} disabled={busy} />
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: spacing.gutter,
  },
  iconBtn: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  title: { ...type.headlineMd, color: palette.primary, textAlign: "center" },
  sub: { ...type.bodyLg, color: palette.onSurfaceVariant },
  label: { ...type.labelLg, color: palette.onSurfaceVariant },
  guruRow: { flexDirection: "row" },
  guruChip: {
    paddingHorizontal: 14,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: palette.surfaceContainerLowest,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: palette.outlineVariant,
  },
  guruChipActive: { backgroundColor: palette.primary, borderColor: palette.primary },
  guruChipTxt: { ...type.labelLg, color: palette.onSurfaceVariant },
  guruChipTxtActive: { color: palette.onPrimary },
  textarea: {
    minHeight: 120,
    padding: spacing.gutter,
    backgroundColor: palette.surfaceContainerLowest,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: palette.outlineVariant,
    textAlignVertical: "top",
    ...type.bodyLg,
    color: palette.onSurface,
  },
  previewCard: {
    marginTop: spacing.stackMd,
    padding: spacing.stackMd,
    backgroundColor: palette.surfaceContainerLowest,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    ...shadow.card,
  },
  stamp: {
    position: "absolute",
    top: -14,
    right: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: palette.secondaryFixed,
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: palette.secondary,
  },
  stampTxt: { ...type.labelMd, color: palette.onSecondaryFixedVariant, fontWeight: "800", letterSpacing: 2 },
  fromLine: { ...type.labelLg, color: palette.secondary },
  toLine: { ...type.headlineMd, color: palette.primary, fontSize: 18 },
  divider: { height: 1, backgroundColor: palette.outlineVariant, marginVertical: spacing.stackSm },
  previewMsg: { ...type.bodyLg, color: palette.onSurface, fontStyle: "italic", textAlign: "center", paddingVertical: spacing.gutter },
  signoff: { ...type.labelLg, color: palette.onSurfaceVariant, textAlign: "right" },
  footer: {
    padding: spacing.gutter,
    backgroundColor: palette.surfaceContainerLowest,
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
  },
});
