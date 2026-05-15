import { useCallback, useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { AppHeader } from "../../components/AppHeader";
import { AudioFAB } from "../../components/AudioFAB";
import { ClassCard } from "../../components/ClassCard";
import { EmptyState } from "../../components/EmptyState";
import { Icon } from "../../components/Icon";
import { PillButton } from "../../components/PillButton";
import { ScreenContainer } from "../../components/ScreenContainer";
import { SectionHeader } from "../../components/SectionHeader";
import { palette, radius, shadow, spacing, type } from "../../constants/theme";
import { useAuth } from "../../lib/auth";
import { useT } from "../../lib/i18n";
import { supabase, type ClassRow } from "../../lib/supabase";

export default function MyClassesTab() {
  const t = useT();
  const { session, profile } = useAuth();
  const [upcoming, setUpcoming] = useState<ClassRow[]>([]);
  const [past, setPast] = useState<ClassRow[]>([]);

  const load = useCallback(async () => {
    if (!session) return;
    const now = new Date().toISOString();
    const [{ data: up }, { data: pa }] = await Promise.all([
      supabase
        .from("classes")
        .select("*")
        .eq("guru_id", session.user.id)
        .gte("scheduled_at", now)
        .order("scheduled_at"),
      supabase
        .from("classes")
        .select("*")
        .eq("guru_id", session.user.id)
        .lt("scheduled_at", now)
        .order("scheduled_at", { ascending: false })
        .limit(10),
    ]);
    setUpcoming((up as ClassRow[]) ?? []);
    setPast((pa as ClassRow[]) ?? []);
  }, [session]);

  useEffect(() => {
    void load();
  }, [load]);

  // Block non-gurus from this screen.
  if (profile && profile.role !== "guru") {
    return (
      <ScreenContainer>
        <AppHeader title={t("brand.name")} />
        <EmptyState
          icon="lock"
          title="Guru-only area"
          sub="This screen is for verified Gurus. Browse classes from the Classes tab."
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer scroll={false}>
      <AppHeader title="My Classes" />
      <ScrollView contentContainerStyle={{ paddingBottom: 140 }} showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <Icon name="groups" size={36} color={palette.onSecondaryContainer} />
          <View style={{ flex: 1 }}>
            <Text style={styles.heroTitle}>You're teaching {upcoming.length} {upcoming.length === 1 ? "session" : "sessions"}</Text>
            <Text style={styles.heroSub}>Manage your upcoming classes and review past sessions.</Text>
          </View>
        </View>

        <View style={{ paddingHorizontal: spacing.marginMobile, marginBottom: spacing.stackMd }}>
          <PillButton
            label="Create new class"
            icon="add"
            onPress={() =>
              Alert.alert(
                t("common.coming_soon"),
                "Class creation form is being built next. For now, ask the admin to insert your classes into Supabase, or use the SQL Editor.",
              )
            }
          />
        </View>

        <SectionHeader title="Upcoming" />
        <View style={styles.list}>
          {upcoming.length === 0 ? (
            <EmptyState
              icon="calendar_today"
              title="No upcoming classes"
              sub="Tap 'Create new class' above to schedule your first session."
            />
          ) : (
            upcoming.map((c) => (
              <View key={c.id}>
                <ClassCard
                  title={c.title}
                  guruName={null}
                  location={c.location}
                  scheduledAt={c.scheduled_at}
                  category={c.category}
                  heroImageUrl={c.hero_image_url}
                />
                <View style={styles.attendeeRow}>
                  <Icon name="person" size={16} color={palette.onSurfaceVariant} />
                  <Text style={styles.attendeeTxt}>
                    {c.attendee_count ?? 0} {c.attendee_count === 1 ? "student" : "students"} registered
                  </Text>
                </View>
              </View>
            ))
          )}
        </View>

        {past.length > 0 ? (
          <>
            <SectionHeader title="Past sessions" />
            <View style={styles.list}>
              {past.map((c) => (
                <View key={c.id} style={{ opacity: 0.7 }}>
                  <ClassCard
                    title={c.title}
                    guruName={null}
                    location={c.location}
                    scheduledAt={c.scheduled_at}
                    category={c.category}
                    heroImageUrl={c.hero_image_url}
                  />
                </View>
              ))}
            </View>
          </>
        ) : null}
      </ScrollView>
      <AudioFAB />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    margin: spacing.marginMobile,
    padding: 18,
    borderRadius: radius.xl,
    backgroundColor: palette.secondaryContainer,
    ...shadow.card,
  },
  heroTitle: { ...type.headlineMd, fontSize: 18, color: palette.onSecondaryContainer },
  heroSub: { ...type.bodyMd, color: palette.onSecondaryContainer, opacity: 0.85 },
  list: { paddingHorizontal: spacing.marginMobile, gap: spacing.gutter },
  attendeeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: spacing.gutter,
    paddingTop: 6,
  },
  attendeeTxt: { ...type.labelMd, color: palette.onSurfaceVariant },
});
