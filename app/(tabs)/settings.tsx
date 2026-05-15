import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { AppHeader } from "../../components/AppHeader";
import { Icon } from "../../components/Icon";
import { PillButton } from "../../components/PillButton";
import { ScreenContainer } from "../../components/ScreenContainer";
import { palette, radius, shadow, spacing, type } from "../../constants/theme";
import { useAuth } from "../../lib/auth";
import { useLocale, useSetLocale, useT } from "../../lib/i18n";

export default function SettingsTab() {
  const t = useT();
  const { profile, signOut } = useAuth();
  const locale = useLocale();
  const setLocale = useSetLocale();

  const isGuru = profile?.role === "guru";

  function confirmLogout() {
    Alert.alert(t("common.logout_q"), t("common.logout_msg"), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("common.logout"),
        style: "destructive",
        onPress: async () => {
          await signOut();
          router.replace("/(auth)/welcome");
        },
      },
    ]);
  }

  return (
    <ScreenContainer>
      <AppHeader title={t("settings.title")} />

      {/* Role badge so user always knows what mode they're in */}
      <View style={styles.roleBadgeWrap}>
        <View style={[styles.roleBadge, isGuru ? styles.roleGuru : styles.roleStudent]}>
          <Icon name={isGuru ? "school" : "local_library"} size={18} color={isGuru ? palette.onSecondaryContainer : palette.onPrimaryContainer} />
          <Text style={[styles.roleTxt, { color: isGuru ? palette.onSecondaryContainer : palette.onPrimaryContainer }]}>
            {isGuru ? t("settings.signed_in_guru") : t("settings.signed_in_student")}
          </Text>
        </View>
        <Text style={styles.roleSub}>{profile?.full_name ?? "—"}{profile?.village ? ` · ${profile.village}` : ""}</Text>
      </View>

      {/* Language */}
      <Card>
        <View style={styles.cardHead}>
          <Icon name="translate" color={palette.primary} />
          <Text style={styles.cardTitle}>{t("settings.language")}</Text>
        </View>
        <View style={styles.langGrid}>
          <LangBtn label="ಕನ್ನಡ" sub="Kannada" active={locale === "kn"} onPress={() => setLocale("kn")} />
          <LangBtn label="English" sub="English" active={locale === "en"} onPress={() => setLocale("en")} />
        </View>
      </Card>

      {/* Profile actions — role-aware */}
      <Card>
        <View style={styles.cardHead}>
          <Icon name="account_circle" color={palette.primary} />
          <Text style={styles.cardTitle}>{t("settings.profile")}</Text>
        </View>

        {/* Both roles can edit basic profile (name, village, photo) */}
        <Pressable style={styles.actionRow} onPress={() => router.push("/edit-profile")}>
          <Icon name="edit" color={palette.onSurfaceVariant} />
          <Text style={styles.actionTxt}>{isGuru ? t("settings.edit_guru_profile") : t("settings.edit_profile_photo")}</Text>
          <Icon name="chevron_right" color={palette.outline} />
        </Pressable>

        {/* Student-only action */}
        {!isGuru ? (
          <Pressable style={styles.actionRow} onPress={() => router.push("/appreciation")}>
            <Icon name="favorite" color={palette.onSurfaceVariant} />
            <Text style={styles.actionTxt}>{t("settings.send_thanks")}</Text>
            <Icon name="chevron_right" color={palette.outline} />
          </Pressable>
        ) : null}

        {/* Guru-only action — now opens the real My Classes tab */}
        {isGuru ? (
          <Pressable style={styles.actionRow} onPress={() => router.push("/(tabs)/my-classes")}>
            <Icon name="groups" color={palette.onSurfaceVariant} />
            <Text style={styles.actionTxt}>My Classes</Text>
            <Icon name="chevron_right" color={palette.outline} />
          </Pressable>
        ) : null}
      </Card>

      {/* About */}
      <Card>
        <View style={styles.cardHead}>
          <Icon name="info" color={palette.primary} />
          <Text style={styles.cardTitle}>{t("settings.about")}</Text>
        </View>
        <Text style={styles.aboutBody}>{t("settings.about_body")}</Text>
        <View style={styles.aboutBadges}>
          <View style={styles.aboutBadge}>
            <Text style={styles.aboutBadgeTxt}>{t("settings.version")}</Text>
          </View>
          <View style={[styles.aboutBadge, { backgroundColor: palette.secondaryFixed }]}>
            <Text style={[styles.aboutBadgeTxt, { color: palette.onSecondaryFixedVariant }]}>{t("settings.community")}</Text>
          </View>
        </View>
      </Card>

      <View style={{ paddingHorizontal: spacing.marginMobile, paddingTop: spacing.stackMd }}>
        <PillButton label={t("common.logout")} icon="logout" variant="danger" onPress={confirmLogout} />
      </View>
      <View style={{ height: 100 }} />
    </ScreenContainer>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

function LangBtn({ label, sub, active, onPress }: { label: string; sub: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={6}
      android_ripple={{ color: palette.primaryFixed }}
      style={({ pressed }) => [
        styles.langBtn,
        active && styles.langBtnActive,
        pressed && !active && { opacity: 0.7 },
      ]}
    >
      {active ? (
        <View style={styles.langCheck}>
          <Icon name="check_circle" color={palette.onPrimary} size={20} />
        </View>
      ) : null}
      <Text style={[styles.langLabel, active && { color: palette.onPrimary }]}>{label}</Text>
      <Text style={[styles.langSub, active && { color: palette.onPrimary, opacity: 0.85 }]}>{sub}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  roleBadgeWrap: { alignItems: "center", paddingTop: spacing.stackSm, gap: 6 },
  roleBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
  },
  roleGuru: { backgroundColor: palette.secondaryContainer },
  roleStudent: { backgroundColor: palette.primaryContainer },
  roleTxt: { ...type.labelLg, fontWeight: "700" },
  roleSub: { ...type.bodyMd, color: palette.onSurfaceVariant },

  card: {
    margin: spacing.marginMobile,
    marginBottom: 0,
    padding: spacing.gutter,
    backgroundColor: palette.surfaceContainerLowest,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    gap: spacing.stackSm,
    ...shadow.card,
  },
  cardHead: { flexDirection: "row", alignItems: "center", gap: 10 },
  cardTitle: { ...type.headlineMd, fontSize: 18, color: palette.onBackground },
  langGrid: { flexDirection: "row", gap: 10 },
  langBtn: {
    flex: 1,
    padding: 16,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: palette.outlineVariant,
    backgroundColor: palette.surfaceContainerLow,
    alignItems: "center",
    overflow: "hidden",
  },
  langBtnActive: { backgroundColor: palette.primary, borderColor: palette.primary },
  langCheck: { position: "absolute", top: 8, right: 8 },
  langLabel: { ...type.headlineMd, color: palette.onBackground, fontSize: 22 },
  langSub: { ...type.labelMd, color: palette.onSurfaceVariant, marginTop: 2 },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: palette.outlineVariant,
  },
  actionTxt: { flex: 1, ...type.bodyLg, color: palette.onBackground },
  aboutBody: { ...type.bodyMd, color: palette.onSurfaceVariant },
  aboutBadges: { flexDirection: "row", gap: 8, marginTop: 8 },
  aboutBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: palette.primaryFixed,
  },
  aboutBadgeTxt: { ...type.labelMd, color: palette.primary, fontWeight: "700" },
});
