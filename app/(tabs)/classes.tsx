import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { AppHeader } from "../../components/AppHeader";
import { AudioFAB } from "../../components/AudioFAB";
import { ClassCard } from "../../components/ClassCard";
import { EmptyState } from "../../components/EmptyState";
import { FilterChip } from "../../components/FilterChip";
import { Icon } from "../../components/Icon";
import { PillButton } from "../../components/PillButton";
import { ScreenContainer } from "../../components/ScreenContainer";
import { SearchInput } from "../../components/SearchInput";
import { palette, radius, spacing, type } from "../../constants/theme";
import { useAuth } from "../../lib/auth";
import { useT } from "../../lib/i18n";
import { supabase, type ClassRow, type Profile } from "../../lib/supabase";

type FullClass = ClassRow & { guru?: { profile?: Profile } };

const CATEGORIES = ["All", "Agriculture", "Technology", "Local Law", "Academic", "Vocational", "Culture"];

export default function ClassesTab() {
  const t = useT();
  const { session } = useAuth();
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [classes, setClasses] = useState<FullClass[]>([]);
  const [myRegs, setMyRegs] = useState<Set<string>>(new Set());

  const load = useCallback(async () => {
    const [{ data: cls }, regs] = await Promise.all([
      supabase
        .from("classes")
        .select("*, guru:gurus!inner(id, profile:profiles!gurus_id_fkey(full_name))")
        .gte("scheduled_at", new Date().toISOString())
        .order("scheduled_at"),
      session
        ? supabase.from("class_registrations").select("class_id").eq("student_id", session.user.id)
        : Promise.resolve({ data: [] as { class_id: string }[] }),
    ]);
    setClasses((cls as FullClass[]) ?? []);
    setMyRegs(new Set(((regs.data ?? []) as { class_id: string }[]).map((r) => r.class_id)));
  }, [session]);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    let list = classes;
    if (category !== "All") list = list.filter((c) => c.category === category);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((c) =>
        [c.title, c.description, c.location, c.guru?.profile?.full_name]
          .filter(Boolean)
          .some((s) => String(s).toLowerCase().includes(q)),
      );
    }
    return list;
  }, [classes, category, search]);

  async function join(c: FullClass) {
    if (!session) {
      Alert.alert(t("common.sign_in_required"), t("common.not_subscribed"));
      return;
    }
    if (myRegs.has(c.id)) {
      Alert.alert(t("common.already_registered"), "");
      return;
    }
    const { error } = await supabase.from("class_registrations").insert({ class_id: c.id, student_id: session.user.id });
    if (error) {
      Alert.alert(t("classes.could_not_join"), error.message);
      return;
    }
    Alert.alert(t("common.registered"), `${t("classes.registered_for")} "${c.title}".`);
    void load();
  }

  return (
    <ScreenContainer scroll={false}>
      <AppHeader title={t("classes.title")} />
      <View style={{ paddingHorizontal: spacing.marginMobile, marginBottom: spacing.stackSm }}>
        <Text style={styles.sub}>{t("classes.sub")}</Text>
      </View>
      <SearchInput value={search} onChangeText={setSearch} placeholder={t("classes.search_placeholder")} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
        {CATEGORIES.map((c) => (
          <FilterChip key={c} label={c} active={c === category} onPress={() => setCategory(c)} />
        ))}
      </ScrollView>
      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {filtered.length === 0 ? (
          <EmptyState icon="groups" title={t("classes.no_match")} sub={t("classes.no_match_sub")} />
        ) : (
          filtered.map((c) => (
            <View key={c.id} style={{ position: "relative" }}>
              <ClassCard
                title={c.title}
                guruName={c.guru?.profile?.full_name}
                location={c.location}
                scheduledAt={c.scheduled_at}
                category={c.category}
                heroImageUrl={c.hero_image_url}
              />
              <View style={styles.joinRow}>
                {myRegs.has(c.id) ? (
                  <View style={styles.joinedBadge}>
                    <Icon name="check_circle" color={palette.primary} size={18} />
                    <Text style={styles.joinedTxt}>{t("common.registered")}</Text>
                  </View>
                ) : (
                  <PillButton label={t("classes.join")} iconRight="arrow_forward" onPress={() => join(c)} />
                )}
              </View>
            </View>
          ))
        )}
      </ScrollView>
      <AudioFAB />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  sub: { ...type.bodyMd, color: palette.onSurfaceVariant },
  chipRow: { paddingHorizontal: spacing.marginMobile, paddingVertical: spacing.stackSm, gap: 10 },
  list: { paddingHorizontal: spacing.marginMobile, gap: spacing.gutter, paddingBottom: 140 },
  joinRow: { padding: spacing.stackSm, alignItems: "flex-end" },
  joinedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: palette.primaryFixed,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius.pill,
  },
  joinedTxt: { ...type.labelLg, color: palette.primary },
});
