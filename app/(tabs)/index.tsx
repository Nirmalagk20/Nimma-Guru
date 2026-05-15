import { useCallback, useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { AppHeader } from "../../components/AppHeader";
import { AudioFAB } from "../../components/AudioFAB";
import { AppreciationCard } from "../../components/AppreciationCard";
import { ClassCard } from "../../components/ClassCard";
import { EmptyState } from "../../components/EmptyState";
import { FilterChip } from "../../components/FilterChip";
import { Icon } from "../../components/Icon";
import { MentorCard } from "../../components/MentorCard";
import { PillButton } from "../../components/PillButton";
import { ScreenContainer } from "../../components/ScreenContainer";
import { SearchInput } from "../../components/SearchInput";
import { SectionHeader } from "../../components/SectionHeader";
import { palette, radius, shadow, spacing, type } from "../../constants/theme";
import { useAuth } from "../../lib/auth";
import { useT } from "../../lib/i18n";
import { supabase, type Appreciation, type ClassRow, type Guru, type Profile, type Skill } from "../../lib/supabase";

type FullGuru = Guru & { profile?: Profile; guru_skills?: { skill: Skill }[] };
type FullAppreciation = Appreciation & { student?: Profile; guru?: { profile?: Profile } };

export default function HomeTab() {
  const { profile } = useAuth();
  // The two flows are completely separate components below. Only one mounts
  // for a given session, so each fetches only the data its UI needs.
  if (profile?.role === "guru") return <GuruDashboard />;
  return <StudentHome />;
}

// =============================================================================
// STUDENT HOME — discovery, browse, send thanks
// =============================================================================
const SKILL_FILTERS = ["All", "Math", "Science", "Kannada Literature", "English", "Carpentry", "Computer Basics"];

function StudentHome() {
  const t = useT();
  const { profile } = useAuth();
  const [activeSkill, setActiveSkill] = useState<string>("All");
  const [search, setSearch] = useState("");
  const [gurus, setGurus] = useState<FullGuru[]>([]);
  const [classes, setClasses] = useState<ClassRow[]>([]);
  const [notes, setNotes] = useState<FullAppreciation[]>([]);
  const [topGuru, setTopGuru] = useState<FullGuru | null>(null);

  const load = useCallback(async () => {
    const [{ data: gurusData }, { data: classData }, { data: notesData }] = await Promise.all([
      supabase
        .from("gurus")
        .select("*, profile:profiles!gurus_id_fkey(*), guru_skills(skill:skills(*))")
        .order("appreciation_count", { ascending: false })
        .limit(12),
      supabase.from("classes").select("*").gte("scheduled_at", new Date().toISOString()).order("scheduled_at").limit(6),
      supabase
        .from("appreciations")
        .select(
          "*, student:profiles!appreciations_student_id_fkey(full_name, avatar_url), guru:gurus!inner(id, profile:profiles!gurus_id_fkey(full_name))",
        )
        .order("created_at", { ascending: false })
        .limit(8),
    ]);
    const list = (gurusData as FullGuru[]) ?? [];
    setGurus(list);
    setTopGuru(list[0] ?? null);
    setClasses((classData as ClassRow[]) ?? []);
    setNotes((notesData as FullAppreciation[]) ?? []);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const visibleGurus = useMemo(() => {
    let list = gurus;
    if (activeSkill !== "All") {
      list = list.filter((g) => g.guru_skills?.some((gs) => gs.skill?.name === activeSkill));
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((g) =>
        [g.profile?.full_name, g.profile?.village, g.headline, g.bio]
          .filter(Boolean)
          .some((s) => String(s).toLowerCase().includes(q)),
      );
    }
    return list;
  }, [gurus, activeSkill, search]);

  const greetingName = profile?.full_name?.split(" ")[0] ?? "Friend";

  return (
    <ScreenContainer scroll={false}>
      <AppHeader title={t("brand.name")} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        <View style={styles.greeting}>
          <Text style={styles.gHello}>
            {t("home.greeting")}, {greetingName}!
          </Text>
          <Text style={styles.gQ}>{t("home.greeting_q_student")}</Text>
        </View>

        <SearchInput value={search} onChangeText={setSearch} placeholder={t("home.search_placeholder")} />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {SKILL_FILTERS.map((s) => (
            <FilterChip key={s} label={s} active={s === activeSkill} onPress={() => setActiveSkill(s)} />
          ))}
        </ScrollView>

        <SectionHeader title={t("home.nearby")} action={t("home.view_all")} onAction={() => router.push("/(tabs)/gurus")} />
        {visibleGurus.length === 0 ? (
          <EmptyState
            icon="school"
            title={gurus.length === 0 ? t("home.no_gurus") : t("home.no_matches")}
            sub={gurus.length === 0 ? t("home.no_gurus_sub") : t("home.no_matches_sub")}
          />
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
            {visibleGurus.map((g) => (
              <View key={g.id} style={styles.hCard}>
                <MentorCard
                  name={g.profile?.full_name ?? "Guru"}
                  village={g.profile?.village}
                  avatarUrl={g.profile?.avatar_url}
                  yearsExperience={g.years_experience}
                  skills={g.guru_skills?.map((gs) => gs.skill?.name).filter(Boolean) as string[]}
                  onPress={() => router.push(`/guru/${g.id}`)}
                />
              </View>
            ))}
          </ScrollView>
        )}

        <SectionHeader title={t("home.upcoming")} action={t("home.view_all")} onAction={() => router.push("/(tabs)/classes")} />
        <View style={styles.classWrap}>
          {classes.length === 0 ? (
            <EmptyState icon="calendar_today" title={t("home.no_classes")} sub={t("home.no_classes_sub")} />
          ) : (
            classes.slice(0, 3).map((c) => (
              <ClassCard
                key={c.id}
                title={c.title}
                guruName={null}
                location={c.location}
                scheduledAt={c.scheduled_at}
                category={c.category}
                heroImageUrl={c.hero_image_url}
              />
            ))
          )}
        </View>

        {topGuru ? (
          <Pressable onPress={() => router.push("/(tabs)/fame")} style={styles.fameCard}>
            <Icon name="workspace_premium" size={36} color={palette.gold} />
            <View style={{ flex: 1 }}>
              <Text style={styles.fameTitle}>{t("home.fame")}</Text>
              <Text style={styles.fameSub}>
                {t("home.top_guru")}: {topGuru.profile?.full_name ?? "—"} · {topGuru.appreciation_count ?? 0} {t("home.thank_yous")}
              </Text>
            </View>
            <Icon name="chevron_right" color={palette.outline} />
          </Pressable>
        ) : null}

        <SectionHeader title={t("home.thank_you_notes")} />
        {notes.length === 0 ? (
          <EmptyState icon="favorite" title={t("home.no_notes")} sub={t("home.no_notes_sub")} />
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
            {notes.map((n) => (
              <View key={n.id} style={{ marginRight: spacing.gutter }}>
                <AppreciationCard
                  studentName={n.student?.full_name ?? "Student"}
                  message={n.message}
                  rating={n.rating ?? undefined}
                  guruName={n.guru?.profile?.full_name ?? undefined}
                />
              </View>
            ))}
          </ScrollView>
        )}

        <View style={{ alignItems: "center", padding: spacing.stackLg }}>
          <PillButton
            label={t("home.send_thanks_cta")}
            icon="favorite"
            variant="secondary"
            onPress={() => router.push("/appreciation")}
          />
        </View>
      </ScrollView>
      <AudioFAB />
    </ScreenContainer>
  );
}

// =============================================================================
// GURU DASHBOARD — stats, my classes, my appreciations, my rank
// =============================================================================
function GuruDashboard() {
  const t = useT();
  const { session, profile } = useAuth();
  const [me, setMe] = useState<Guru | null>(null);
  const [myClasses, setMyClasses] = useState<ClassRow[]>([]);
  const [myAppreciations, setMyAppreciations] = useState<FullAppreciation[]>([]);
  const [rank, setRank] = useState<number | null>(null);

  const load = useCallback(async () => {
    if (!session) return;
    const [{ data: gRow }, { data: clRows }, { data: apRows }, { count: higherCount }] = await Promise.all([
      supabase.from("gurus").select("*").eq("id", session.user.id).maybeSingle(),
      supabase
        .from("classes")
        .select("*")
        .eq("guru_id", session.user.id)
        .gte("scheduled_at", new Date().toISOString())
        .order("scheduled_at")
        .limit(5),
      supabase
        .from("appreciations")
        .select("*, student:profiles!appreciations_student_id_fkey(full_name, avatar_url)")
        .eq("guru_id", session.user.id)
        .order("created_at", { ascending: false })
        .limit(8),
      // For rank: count Gurus with strictly more appreciations than me.
      supabase
        .from("gurus")
        .select("id", { count: "exact", head: true })
        .gt("appreciation_count", 0), // placeholder; corrected below
    ]);
    const guruRow = (gRow as Guru) ?? null;
    setMe(guruRow);
    setMyClasses((clRows as ClassRow[]) ?? []);
    setMyAppreciations((apRows as FullAppreciation[]) ?? []);

    // Compute actual rank now that we know my appreciation count.
    if (guruRow) {
      const { count } = await supabase
        .from("gurus")
        .select("id", { count: "exact", head: true })
        .gt("appreciation_count", guruRow.appreciation_count);
      setRank((count ?? 0) + 1);
    }
  }, [session]);

  useEffect(() => {
    void load();
  }, [load]);

  const greetingName = profile?.full_name?.split(" ")[0] ?? "Guru";

  return (
    <ScreenContainer scroll={false}>
      <AppHeader title={t("brand.name")} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        <View style={styles.greetingGuru}>
          <Text style={styles.gHello}>
            {t("home.greeting")}, {greetingName}!
          </Text>
          <Text style={styles.gQ}>{t("home.greeting_q_guru")}</Text>
        </View>

        {/* KPI row — three stats cards */}
        <View style={styles.kpiRow}>
          <KpiCard
            icon="favorite"
            color={palette.secondaryContainer}
            value={String(me?.appreciation_count ?? 0)}
            label={t("guru.appreciations")}
          />
          <KpiCard
            icon="groups"
            color={palette.primaryFixedDim}
            value={String(me?.student_count ?? 0)}
            label={t("guru.students")}
          />
          <KpiCard
            icon="calendar_today"
            color={palette.tertiaryFixedDim}
            value={String(myClasses.length)}
            label={t("home.upcoming")}
          />
        </View>

        <SectionHeader title={t("home.upcoming")} action={t("home.view_all")} onAction={() => router.push("/(tabs)/my-classes")} />
        <View style={styles.classWrap}>
          {myClasses.length === 0 ? (
            <EmptyState icon="calendar_today" title={t("home.no_classes")} sub="Create a class from My Classes to start teaching." />
          ) : (
            myClasses.slice(0, 3).map((c) => (
              <ClassCard
                key={c.id}
                title={c.title}
                guruName={null}
                location={c.location}
                scheduledAt={c.scheduled_at}
                category={c.category}
                heroImageUrl={c.hero_image_url}
              />
            ))
          )}
        </View>

        {/* My ranking on Wall of Fame */}
        {me && rank ? (
          <Pressable onPress={() => router.push("/(tabs)/fame")} style={styles.fameCard}>
            <Icon name="workspace_premium" size={36} color={rank <= 3 ? palette.gold : palette.outline} />
            <View style={{ flex: 1 }}>
              <Text style={styles.fameTitle}>
                {rank === 1 ? "🥇 #1 " : rank === 2 ? "🥈 #2 " : rank === 3 ? "🥉 #3 " : `#${rank} `}
                {t("home.fame")}
              </Text>
              <Text style={styles.fameSub}>
                {me.appreciation_count} {t("home.thank_yous")} — keep teaching, keep growing.
              </Text>
            </View>
            <Icon name="chevron_right" color={palette.outline} />
          </Pressable>
        ) : null}

        <SectionHeader title={t("home.thank_you_notes")} />
        {myAppreciations.length === 0 ? (
          <EmptyState icon="favorite" title={t("home.no_notes")} sub="Your students' thank-you notes will appear here." />
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
            {myAppreciations.map((n) => (
              <View key={n.id} style={{ marginRight: spacing.gutter }}>
                <AppreciationCard
                  studentName={n.student?.full_name ?? "Student"}
                  message={n.message}
                  rating={n.rating ?? undefined}
                />
              </View>
            ))}
          </ScrollView>
        )}

        <View style={{ alignItems: "center", padding: spacing.stackLg, gap: spacing.stackSm }}>
          <PillButton
            label={t("home.edit_guru_cta")}
            icon="edit"
            variant="secondary"
            onPress={() => router.push("/edit-profile")}
          />
        </View>
      </ScrollView>
      <AudioFAB />
    </ScreenContainer>
  );
}

function KpiCard({ icon, color, value, label }: { icon: string; color: string; value: string; label: string }) {
  return (
    <View style={styles.kpi}>
      <View style={[styles.kpiIcon, { backgroundColor: color }]}>
        <Icon name={icon} size={22} color={palette.onPrimary} />
      </View>
      <Text style={styles.kpiValue}>{value}</Text>
      <Text style={styles.kpiLabel} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  greeting: {
    margin: spacing.marginMobile,
    padding: 20,
    borderRadius: radius.xl,
    backgroundColor: palette.primaryContainer,
    ...shadow.card,
  },
  greetingGuru: {
    margin: spacing.marginMobile,
    padding: 20,
    borderRadius: radius.xl,
    backgroundColor: palette.secondaryContainer,
    ...shadow.card,
  },
  gHello: { ...type.headlineLg, color: palette.onPrimary },
  gQ: { ...type.bodyMd, color: palette.onPrimaryContainer, marginTop: 4 },
  chipRow: { paddingHorizontal: spacing.marginMobile, paddingVertical: spacing.stackSm, gap: 10 },
  hScroll: { paddingHorizontal: spacing.marginMobile, paddingVertical: spacing.stackSm, gap: spacing.gutter },
  hCard: { width: 280, marginRight: spacing.gutter },
  classWrap: { paddingHorizontal: spacing.marginMobile, gap: spacing.gutter },
  fameCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    margin: spacing.marginMobile,
    padding: 20,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    backgroundColor: palette.surfaceContainerLow,
    ...shadow.card,
  },
  fameTitle: { ...type.headlineMd, color: palette.primary, fontSize: 18 },
  fameSub: { ...type.bodyMd, color: palette.onSurfaceVariant },

  // KPI tiles
  kpiRow: {
    flexDirection: "row",
    gap: spacing.stackSm,
    marginHorizontal: spacing.marginMobile,
    marginBottom: spacing.stackMd,
  },
  kpi: {
    flex: 1,
    backgroundColor: palette.surfaceContainerLowest,
    padding: 14,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    alignItems: "center",
    gap: 6,
    ...shadow.card,
  },
  kpiIcon: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  kpiValue: { ...type.headlineLg, color: palette.primary, fontSize: 24 },
  kpiLabel: { ...type.labelMd, color: palette.onSurfaceVariant },
});
