import { useCallback, useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { AppHeader } from "../../components/AppHeader";
import { AudioFAB } from "../../components/AudioFAB";
import { EmptyState } from "../../components/EmptyState";
import { FilterChip } from "../../components/FilterChip";
import { MentorCard } from "../../components/MentorCard";
import { ScreenContainer } from "../../components/ScreenContainer";
import { SearchInput } from "../../components/SearchInput";
import { palette, spacing, type } from "../../constants/theme";
import { useT } from "../../lib/i18n";
import { supabase, type Guru, type Profile, type Skill } from "../../lib/supabase";

type FullGuru = Guru & { profile?: Profile; guru_skills?: { skill: Skill }[] };

export default function GurusTab() {
  const t = useT();
  const [skills, setSkills] = useState<Skill[]>([]);
  const [activeSkill, setActiveSkill] = useState<string>("All");
  const [search, setSearch] = useState("");
  const [gurus, setGurus] = useState<FullGuru[]>([]);

  const load = useCallback(async () => {
    const [{ data: skillData }, { data: gurusData }] = await Promise.all([
      supabase.from("skills").select("*").order("name").limit(8),
      supabase
        .from("gurus")
        .select("*, profile:profiles!gurus_id_fkey(*), guru_skills(skill:skills(*))")
        .order("appreciation_count", { ascending: false }),
    ]);
    setSkills((skillData as Skill[]) ?? []);
    setGurus((gurusData as FullGuru[]) ?? []);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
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

  const chips = ["All", ...skills.map((s) => s.name)];

  return (
    <ScreenContainer scroll={false}>
      <AppHeader title={t("gurus.title")} />
      <View style={{ paddingHorizontal: spacing.marginMobile, marginBottom: spacing.stackSm }}>
        <Text style={styles.sub}>{t("gurus.sub")}</Text>
      </View>
      <SearchInput value={search} onChangeText={setSearch} placeholder={t("gurus.search_placeholder")} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
        {chips.map((s) => (
          <FilterChip key={s} label={s} active={s === activeSkill} onPress={() => setActiveSkill(s)} />
        ))}
      </ScrollView>
      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {filtered.length === 0 ? (
          <EmptyState icon="school" title={t("gurus.no_match")} sub={t("gurus.no_match_sub")} />
        ) : (
          filtered.map((g) => (
            <MentorCard
              key={g.id}
              name={g.profile?.full_name ?? "Guru"}
              village={g.profile?.village}
              avatarUrl={g.profile?.avatar_url}
              yearsExperience={g.years_experience}
              skills={g.guru_skills?.map((gs) => gs.skill?.name).filter(Boolean) as string[]}
              onPress={() => router.push(`/guru/${g.id}`)}
            />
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
  list: { paddingHorizontal: spacing.marginMobile, gap: spacing.gutter, paddingBottom: 120 },
});
