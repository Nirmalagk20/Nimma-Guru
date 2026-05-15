import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Icon } from "../../components/Icon";
import { PillButton } from "../../components/PillButton";
import { palette, radius, shadow, spacing, type } from "../../constants/theme";
import { useAuth } from "../../lib/auth";
import { useT } from "../../lib/i18n";

type Mode = "signin" | "signup";

export default function Welcome() {
  const t = useT();
  const { signIn, signUp } = useAuth();
  const [role, setRole] = useState<"guru" | "student">("student");
  const [mode, setMode] = useState<Mode>("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!email || !password) {
      Alert.alert(t("common.missing_info"), t("welcome.need_email_pw"));
      return;
    }
    if (mode === "signup") {
      if (!fullName) {
        Alert.alert(t("common.missing_info"), t("welcome.need_name"));
        return;
      }
      if (password.length < 6) {
        Alert.alert(t("welcome.weak_password"), t("welcome.weak_password_msg"));
        return;
      }
      if (password !== confirmPassword) {
        Alert.alert(t("welcome.passwords_mismatch"), t("welcome.passwords_mismatch_msg"));
        return;
      }
    }
    setBusy(true);
    const { error } =
      mode === "signin" ? await signIn(email, password) : await signUp({ email, password, fullName, role });
    setBusy(false);
    if (error) {
      Alert.alert(mode === "signin" ? t("welcome.sign_in_failed") : t("welcome.sign_up_failed"), error);
      return;
    }
    if (mode === "signup") {
      Alert.alert(t("welcome.account_created"), t("welcome.account_created_msg"));
      setMode("signin");
      setConfirmPassword("");
      return;
    }
    router.replace("/(tabs)");
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 24}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <View style={styles.logoChip}>
              <Icon name="school" color={palette.onPrimaryContainer} size={40} />
            </View>
            <Text style={styles.brand}>{t("brand.name")}</Text>
            <Text style={styles.sub}>{t("brand.welcome_sub")}</Text>
          </View>

          <Text style={styles.h2}>{t("welcome.i_am_a")}</Text>
          <RoleCard
            icon="school"
            color={palette.secondaryContainer}
            fg={palette.onSecondaryContainer}
            title={t("welcome.continue_as_guru")}
            sub={t("welcome.guru_sub")}
            active={role === "guru"}
            onPress={() => setRole("guru")}
          />
          <RoleCard
            icon="local_library"
            color={palette.primaryContainer}
            fg={palette.onPrimaryContainer}
            title={t("welcome.continue_as_student")}
            sub={t("welcome.student_sub")}
            active={role === "student"}
            onPress={() => setRole("student")}
          />

          <View style={styles.divider} />

          {mode === "signup" ? (
            <Field label={t("welcome.full_name")} value={fullName} onChangeText={setFullName} placeholder={t("welcome.full_name_placeholder")} />
          ) : null}
          <Field
            label={t("welcome.email_label")}
            value={email}
            onChangeText={setEmail}
            placeholder={t("welcome.email_placeholder")}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <Field
            label={t("welcome.password_label")}
            value={password}
            onChangeText={setPassword}
            placeholder={t("welcome.password_placeholder")}
            secureTextEntry
            autoCapitalize="none"
          />
          {mode === "signup" ? (
            <Field
              label={t("welcome.confirm_password_label")}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder={t("welcome.confirm_password_placeholder")}
              secureTextEntry
              autoCapitalize="none"
            />
          ) : null}

          <PillButton
            label={mode === "signin" ? t("welcome.sign_in") : t("welcome.sign_up")}
            onPress={submit}
            iconRight="arrow_forward"
            disabled={busy}
          />
          <Pressable onPress={() => setMode(mode === "signin" ? "signup" : "signin")} hitSlop={8}>
            <Text style={styles.switch}>{mode === "signin" ? t("welcome.need_account") : t("welcome.have_account")}</Text>
          </Pressable>

          {/* Spacer so the bottom field is still reachable when the keyboard is open */}
          <View style={{ height: 80 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function RoleCard({
  icon,
  color,
  fg,
  title,
  sub,
  active,
  onPress,
}: {
  icon: string;
  color: string;
  fg: string;
  title: string;
  sub: string;
  active?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={[styles.roleCard, active && styles.roleActive]}>
      <View style={[styles.roleIcon, { backgroundColor: color }]}>
        <Icon name={icon} color={fg} size={28} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.roleTitle}>{title}</Text>
        <Text style={styles.roleSub}>{sub}</Text>
      </View>
      <Icon name="chevron_right" color={palette.outline} />
    </Pressable>
  );
}

function Field(props: React.ComponentProps<typeof TextInput> & { label: string }) {
  const { label, ...rest } = props;
  return (
    <View>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput {...rest} placeholderTextColor={palette.outline} style={styles.input} />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.background },
  scroll: { padding: spacing.marginMobile, gap: spacing.stackMd, paddingBottom: spacing.stackLg },
  header: { alignItems: "center", gap: spacing.stackSm, paddingTop: spacing.stackMd },
  logoChip: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: palette.primaryContainer,
    alignItems: "center",
    justifyContent: "center",
    ...shadow.card,
  },
  brand: { ...type.headlineXl, color: palette.onBackground },
  sub: { ...type.bodyLg, color: palette.onSurfaceVariant, textAlign: "center", maxWidth: 320 },
  h2: { ...type.headlineMd, color: palette.onBackground, marginTop: spacing.stackSm },
  roleCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.stackSm,
    padding: 16,
    backgroundColor: palette.surfaceContainerLowest,
    borderRadius: radius.xl,
    borderWidth: 2,
    borderColor: palette.outlineVariant + "60",
    ...shadow.card,
  },
  roleActive: { borderColor: palette.primary, backgroundColor: palette.surfaceContainerLow },
  roleIcon: { width: 56, height: 56, borderRadius: 28, alignItems: "center", justifyContent: "center" },
  roleTitle: { ...type.headlineMd, color: palette.primary, fontSize: 18 },
  roleSub: { ...type.bodyMd, color: palette.onSurfaceVariant },
  divider: { height: 1, backgroundColor: palette.outlineVariant, marginVertical: spacing.stackSm },
  fieldLabel: { ...type.labelLg, color: palette.onSurfaceVariant, marginBottom: 6 },
  input: {
    height: spacing.touchTargetMin,
    paddingHorizontal: 16,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: palette.outlineVariant,
    backgroundColor: palette.surfaceContainerLowest,
    ...type.bodyLg,
    color: palette.onSurface,
  },
  switch: { ...type.labelLg, color: palette.primary, textAlign: "center", textDecorationLine: "underline" },
});
