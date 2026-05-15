import { useCallback, useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import { AppHeader } from "../../components/AppHeader";
import { AudioFAB } from "../../components/AudioFAB";
import { EmptyState } from "../../components/EmptyState";
import { Icon } from "../../components/Icon";
import { ScreenContainer } from "../../components/ScreenContainer";
import { SearchInput } from "../../components/SearchInput";
import { palette, radius, shadow, spacing, type } from "../../constants/theme";
import { useT } from "../../lib/i18n";
import { supabase, type Guru, type Profile } from "../../lib/supabase";

type FullGuru = Guru & { profile?: Profile };

const FALLBACK = "https://ui-avatars.com/api/?background=0a6136&color=fff&size=256&name=Guru";

export default function FameTab() {
  const t = useT();
  const [list, setList] = useState<FullGuru[]>([]);
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    const { data } = await supabase
      .from("gurus")
      .select("*, profile:profiles!gurus_id_fkey(*)")
      .order("appreciation_count", { ascending: false })
      .limit(20);
    setList((data as FullGuru[]) ?? []);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    if (!search.trim()) return list;
    const q = search.toLowerCase();
    return list.filter((g) =>
      [g.profile?.full_name, g.headline, g.profile?.village].filter(Boolean).some((s) => String(s).toLowerCase().includes(q)),
    );
  }, [list, search]);

  const podium = filtered.slice(0, 3);
  const rest = filtered.slice(3);

  return (
    <ScreenContainer scroll={false}>
      <AppHeader title={t("fame.title")} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 140 }}>
        <View style={{ paddingHorizontal: spacing.marginMobile }}>
          <Text style={styles.sub}>{t("fame.sub")}</Text>
        </View>

        {podium.length > 0 ? (
          <View style={styles.podiumWrap}>
            {/* Rank 2 — silver, smaller */}
            <PodiumSlot g={podium[1]} rank={2} color={palette.silver} />
            {/* Rank 1 — gold, largest */}
            <PodiumSlot g={podium[0]} rank={1} color={palette.gold} large />
            {/* Rank 3 — bronze, smaller */}
            <PodiumSlot g={podium[2]} rank={3} color={palette.bronze} />
          </View>
        ) : (
          <EmptyState icon="workspace_premium" title={t("fame.no_leaders")} sub={t("fame.no_leaders_sub")} />
        )}

        <SearchInput value={search} onChangeText={setSearch} placeholder={t("fame.search_placeholder")} />
        <View style={styles.list}>
          {rest.map((g, idx) => (
            <Pressable key={g.id} onPress={() => router.push(`/guru/${g.id}`)} style={styles.row}>
              <View style={styles.rankBadge}>
                <Text style={styles.rankTxt}>#{idx + 4}</Text>
              </View>
              <Image
                source={{ uri: g.profile?.avatar_url ?? FALLBACK }}
                style={styles.rowAvatar}
                contentFit="cover"
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.rowName}>{g.profile?.full_name ?? "Guru"}</Text>
                {g.headline ? <Text style={styles.rowSub}>{g.headline}</Text> : null}
              </View>
              <View style={styles.countRow}>
                <Icon name="favorite" size={16} color={palette.secondaryContainer} />
                <Text style={styles.countTxt}>{g.appreciation_count}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      </ScrollView>
      <AudioFAB />
    </ScreenContainer>
  );
}

function PodiumSlot({ g, rank, color, large }: { g: FullGuru | undefined; rank: number; color: string; large?: boolean }) {
  if (!g) {
    return <View style={[styles.podiumSlot, large && styles.podiumSlotLarge]} />;
  }
  return (
    <Pressable onPress={() => router.push(`/guru/${g.id}`)} style={[styles.podiumSlot, large && styles.podiumSlotLarge]}>
      <View style={[styles.medal, { backgroundColor: color }]}>
        <Text style={styles.medalRank}>{rank}</Text>
      </View>
      <View style={[styles.podiumAvatarWrap, { borderColor: color, transform: [{ scale: large ? 1.05 : 1 }] }]}>
        <Image source={{ uri: g.profile?.avatar_url ?? FALLBACK }} style={styles.podiumAvatar} contentFit="cover" />
      </View>
      <Text style={styles.podiumName} numberOfLines={1}>
        {g.profile?.full_name ?? "Guru"}
      </Text>
      <View style={styles.countRow}>
        <Icon name="favorite" size={14} color={color} />
        <Text style={[styles.countTxt, large && { fontWeight: "800" }]}>{g.appreciation_count}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  sub: { ...type.bodyMd, color: palette.onSurfaceVariant, marginBottom: spacing.stackMd, marginTop: 4 },
  podiumWrap: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-around",
    paddingHorizontal: spacing.marginMobile,
    marginVertical: spacing.stackMd,
  },
  podiumSlot: { alignItems: "center", gap: 6, width: 100 },
  podiumSlotLarge: { width: 120 },
  medal: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: -8,
    zIndex: 2,
    ...shadow.card,
  },
  medalRank: { ...type.labelLg, color: "#fff", fontWeight: "800" },
  podiumAvatarWrap: { width: 88, height: 88, borderRadius: 44, borderWidth: 4, overflow: "hidden", ...shadow.card },
  podiumAvatar: { width: "100%", height: "100%" },
  podiumName: { ...type.labelLg, color: palette.onBackground, textAlign: "center", width: "100%" },
  countRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  countTxt: { ...type.labelLg, color: palette.onSurfaceVariant },
  list: { paddingHorizontal: spacing.marginMobile, marginTop: spacing.stackMd, gap: spacing.stackSm },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.gutter,
    backgroundColor: palette.surfaceContainerLowest,
    padding: spacing.stackSm,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
  },
  rankBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: palette.surfaceContainerHigh,
    alignItems: "center",
    justifyContent: "center",
  },
  rankTxt: { ...type.labelLg, color: palette.onSurfaceVariant, fontWeight: "800" },
  rowAvatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: palette.primaryContainer },
  rowName: { ...type.headlineMd, fontSize: 16, color: palette.onBackground },
  rowSub: { ...type.bodyMd, fontSize: 13, color: palette.onSurfaceVariant },
});
