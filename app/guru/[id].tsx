import { useCallback, useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppreciationCard } from "../../components/AppreciationCard";
import { Icon } from "../../components/Icon";
import { PillButton } from "../../components/PillButton";
import { palette, radius, shadow, spacing, type } from "../../constants/theme";
import { useAuth } from "../../lib/auth";
import { useT } from "../../lib/i18n";
import { supabase, type Appreciation, type ClassRow, type Guru, type Profile, type Skill } from "../../lib/supabase";

type FullGuru = Guru & { profile?: Profile; guru_skills?: { skill: Skill }[] };
type FullAppreciation = Appreciation & { student?: Profile };

const HERO_FALLBACK =
  "https://images.unsplash.com/photo-1542810634-71277d95dcbb?auto=format&fit=crop&w=900&q=70";

export default function GuruDetail() {
  const t = useT();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { session } = useAuth();
  const [g, setG] = useState<FullGuru | null>(null);
  const [classes, setClasses] = useState<ClassRow[]>([]);
  const [notes, setNotes] = useState<FullAppreciation[]>([]);

  const load = useCallback(async () => {
    if (!id) return;
    const [{ data }, { data: cls }, { data: ns }] = await Promise.all([
      supabase
        .from("gurus")
        .select("*, profile:profiles!gurus_id_fkey(*), guru_skills(skill:skills(*))")
        .eq("id", id)
        .maybeSingle(),
      supabase
        .from("classes")
        .select("*")
        .eq("guru_id", id)
        .gte("scheduled_at", new Date().toISOString())
        .order("scheduled_at")
        .limit(4),
      supabase
        .from("appreciations")
        .select("*, student:profiles!appreciations_student_id_fkey(full_name, avatar_url)")
        .eq("guru_id", id)
        .order("created_at", { ascending: false })
        .limit(8),
    ]);
    setG((data as FullGuru) ?? null);
    setClasses((cls as ClassRow[]) ?? []);
    setNotes((ns as FullAppreciation[]) ?? []);
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  async function registerForClass(classId: string) {
    if (!session) {
      Alert.alert(t("common.sign_in_required"), t("guru.sign_in_to_register"));
      return;
    }
    const { error } = await supabase.from("class_registrations").insert({ class_id: classId, student_id: session.user.id });
    if (error) {
      Alert.alert(t("common.could_not_register"), error.message);
      return;
    }
    Alert.alert(t("common.registered"), t("common.session_registered"));
    void load();
  }

  if (!g) {
    return (
      <SafeAreaView style={styles.safe}>
        <Pressable onPress={() => router.back()} style={styles.backFab}>
          <Icon name="arrow_back" color={palette.onSurface} />
        </Pressable>
        <Text style={{ padding: spacing.stackLg, textAlign: "center", color: palette.onSurfaceVariant }}>
          {t("common.loading")}
        </Text>
      </SafeAreaView>
    );
  }

  const skills = g.guru_skills?.map((gs) => gs.skill?.name).filter(Boolean) as string[];
  const heroUrl = g.hero_image_url ?? g.profile?.avatar_url ?? HERO_FALLBACK;

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 140 }}>
        <View style={styles.heroWrap}>
          <Image source={{ uri: heroUrl }} style={styles.hero} contentFit="cover" />
          <LinearGradient colors={["transparent", "rgba(0,0,0,0.7)"]} style={styles.heroGrad} />
          <Pressable onPress={() => router.back()} style={styles.backFab}>
            <Icon name="arrow_back" color={palette.onSurface} />
          </Pressable>
          <View style={styles.heroText}>
            <Text style={styles.heroName}>{g.profile?.full_name ?? "Guru"}</Text>
            {g.headline ? <Text style={styles.heroHeadline}>{g.headline}</Text> : null}
          </View>
        </View>

        <View style={styles.statsRow}>
          <Stat icon="verified" color={palette.primary} label={t("guru.experience")} value={`${g.years_experience}+ yrs`} />
          <Stat icon="star" color={palette.secondaryContainer} label={t("guru.rating")} value={String(g.rating ?? 5)} />
          <Stat icon="groups" color={palette.tertiary} label={t("guru.students")} value={String(g.student_count ?? 0)} />
        </View>

        {g.bio ? (
          <View style={styles.section}>
            <Text style={styles.h2}>{t("guru.village_wisdom")}</Text>
            <Text style={styles.body}>{g.bio}</Text>
          </View>
        ) : null}

        {skills?.length ? (
          <View style={styles.section}>
            <Text style={styles.h2}>{t("guru.subjects_taught")}</Text>
            <View style={styles.skillRow}>
              {skills.map((s) => (
                <View key={s} style={styles.skillBadge}>
                  <Text style={styles.skillTxt}>{s}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {g.call_time_from || g.call_time_until ? (
          <View style={styles.section}>
            <Text style={styles.h2}>{t("guru.call_time")}</Text>
            <View style={styles.timeRow}>
              <Icon name="schedule" color={palette.primary} />
              <Text style={styles.body}>
                {g.call_time_from ?? "—"} {t("guru.to_")} {g.call_time_until ?? "—"}
              </Text>
            </View>
          </View>
        ) : null}

        {classes.length ? (
          <View style={styles.section}>
            <Text style={styles.h2}>{t("guru.upcoming_sessions")}</Text>
            {classes.map((c) => (
              <View key={c.id} style={styles.classRow}>
                <View style={styles.dateBox}>
                  <Text style={styles.dateDay}>
                    {new Date(c.scheduled_at).toLocaleDateString(undefined, { day: "2-digit" })}
                  </Text>
                  <Text style={styles.dateMonth}>
                    {new Date(c.scheduled_at).toLocaleDateString(undefined, { month: "short" }).toUpperCase()}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.classTitle}>{c.title}</Text>
                  {c.location ? (
                    <View style={styles.metaRow}>
                      <Icon name="location_on" size={14} color={palette.onSurfaceVariant} />
                      <Text style={styles.meta} numberOfLines={1}>
                        {c.location}
                      </Text>
                    </View>
                  ) : null}
                </View>
                <PillButton label={t("guru.join")} variant="primary" onPress={() => registerForClass(c.id)} />
              </View>
            ))}
          </View>
        ) : null}

        {notes.length ? (
          <View style={styles.section}>
            <Text style={styles.h2}>{t("guru.appreciations")}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.gutter }}>
              {notes.map((n) => (
                <AppreciationCard
                  key={n.id}
                  studentName={n.student?.full_name}
                  message={n.message}
                  rating={n.rating ?? undefined}
                />
              ))}
            </ScrollView>
          </View>
        ) : null}
      </ScrollView>

      <SafeAreaView edges={["bottom"]} style={styles.footer}>
        {/*
          Only students send thank-yous. Gurus see just the Register button — and if they're
          viewing their own profile, Register is hidden too (they don't register for their own class).
        */}
        {session && session.user.id !== g.id ? (
          <PillButton
            label={t("common.thank")}
            icon="favorite"
            variant="secondary"
            onPress={() => router.push({ pathname: "/appreciation", params: { guruId: g.id } })}
            style={{ flex: 1 }}
          />
        ) : null}
        {session && session.user.id !== g.id ? (
          <PillButton
            label={t("common.register")}
            iconRight="arrow_forward"
            onPress={() => classes[0] && registerForClass(classes[0].id)}
            disabled={classes.length === 0}
            style={{ flex: 1 }}
          />
        ) : (
          <PillButton
            label={t("guru.edit_my_profile")}
            icon="edit"
            onPress={() => router.push("/edit-profile")}
            style={{ flex: 1 }}
          />
        )}
      </SafeAreaView>
    </View>
  );
}

function Stat({ icon, color, label, value }: { icon: string; color: string; label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Icon name={icon} size={20} color={color} />
      <Text style={styles.statVal}>{value}</Text>
      <Text style={styles.statLab}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.background },
  safe: { flex: 1, backgroundColor: palette.background },
  heroWrap: { width: "100%", height: 320 },
  hero: { width: "100%", height: "100%" },
  heroGrad: { position: "absolute", inset: 0 },
  backFab: {
    position: "absolute",
    top: 48,
    left: spacing.gutter,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: palette.surfaceContainerLowest,
    alignItems: "center",
    justifyContent: "center",
    ...shadow.card,
  },
  heroText: { position: "absolute", left: spacing.marginMobile, right: spacing.marginMobile, bottom: 20 },
  heroName: { ...type.headlineXl, color: "#fff" },
  heroHeadline: { ...type.bodyLg, color: "#fff", opacity: 0.9 },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginHorizontal: spacing.marginMobile,
    marginTop: -28,
    padding: spacing.gutter,
    backgroundColor: palette.surfaceContainerLowest,
    borderRadius: radius.xl,
    ...shadow.card,
  },
  stat: { flex: 1, alignItems: "center", gap: 4 },
  statVal: { ...type.headlineMd, color: palette.primary, fontSize: 18 },
  statLab: { ...type.labelMd, color: palette.onSurfaceVariant },
  section: { paddingHorizontal: spacing.marginMobile, marginTop: spacing.stackMd, gap: spacing.stackSm },
  h2: { ...type.headlineMd, color: palette.onBackground },
  body: { ...type.bodyLg, color: palette.onSurfaceVariant },
  skillRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  skillBadge: { backgroundColor: palette.secondaryFixed, paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.pill },
  skillTxt: { ...type.labelLg, color: palette.onSecondaryFixedVariant },
  timeRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  classRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.gutter,
    backgroundColor: palette.surfaceContainerLowest,
    padding: spacing.gutter,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
  },
  dateBox: {
    width: 56,
    height: 56,
    borderRadius: radius.lg,
    backgroundColor: palette.primaryFixed,
    alignItems: "center",
    justifyContent: "center",
  },
  dateDay: { ...type.headlineMd, color: palette.primary },
  dateMonth: { ...type.labelMd, color: palette.primary, fontSize: 10 },
  classTitle: { ...type.headlineMd, color: palette.onBackground, fontSize: 16 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: 2 },
  meta: { ...type.bodyMd, fontSize: 13, color: palette.onSurfaceVariant },
  footer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
    gap: spacing.stackSm,
    padding: spacing.gutter,
    backgroundColor: palette.surfaceContainerLowest,
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
  },
});
