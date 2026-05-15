import { useCallback, useEffect, useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Icon } from "../components/Icon";
import { PillButton } from "../components/PillButton";
import { palette, radius, shadow, spacing, type } from "../constants/theme";
import { useAuth } from "../lib/auth";
import { useT } from "../lib/i18n";
import { supabase, type Guru, type Skill } from "../lib/supabase";

const FALLBACK_AVATAR = "https://ui-avatars.com/api/?background=0a6136&color=fff&size=256&name=User";

// Role-strict Edit Profile. Two separate render branches, no merging:
//   • Student: full name, village, avatar — that's it
//   • Guru:    full name, village, avatar + headline, bio, years, skills, hours
// Role is set at signup and is NOT toggleable from this screen.
export default function EditProfile() {
  const { profile } = useAuth();
  if (profile?.role === "guru") return <GuruEditor />;
  return <StudentEditor />;
}

// =============================================================================
// STUDENT — basic profile only (name, village, photo)
// =============================================================================
function StudentEditor() {
  const t = useT();
  const { session, profile, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState(profile?.full_name ?? "");
  const [village, setVillage] = useState(profile?.village ?? "");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(profile?.avatar_url ?? null);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function pickPhoto() {
    if (!session) return;
    const url = await pickAndUploadAvatar(session.user.id, setUploading, t);
    if (url) {
      setAvatarUrl(url);
      await refreshProfile();
    }
  }

  async function save() {
    if (!session) return;
    if (!fullName.trim()) {
      Alert.alert(t("common.missing_info"), t("edit.please_name"));
      return;
    }
    setBusy(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: fullName.trim(),
        village: village.trim() || null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", session.user.id);
    setBusy(false);
    if (error) {
      Alert.alert(t("common.save_failed"), error.message);
      return;
    }
    await refreshProfile();
    Alert.alert(t("common.saved"), t("edit.profile_saved"));
    router.back();
  }

  return (
    <ProfileShell
      title={t("edit.title_student")}
      avatarUrl={avatarUrl}
      onPickPhoto={pickPhoto}
      uploading={uploading}
      onSave={save}
      busy={busy}
      helper={uploading ? t("edit.photo_uploading") : t("edit.photo_upload")}
    >
      <Field label={t("edit.full_name")} value={fullName} onChangeText={setFullName} placeholder={t("edit.full_name_placeholder")} autoCapitalize="words" />
      <Field label={t("edit.village")} value={village} onChangeText={setVillage} placeholder={t("edit.village_placeholder")} autoCapitalize="words" />
      <View style={styles.studentNote}>
        <Icon name="info" size={18} color={palette.onPrimaryContainer} />
        <Text style={styles.studentNoteTxt}>
          You're signed in as a Student. Want to teach? Contact the Nimma Guru community to apply as a Guru.
        </Text>
      </View>
    </ProfileShell>
  );
}

// =============================================================================
// GURU — full Guru profile (name, village, photo + bio, skills, hours)
// =============================================================================
function GuruEditor() {
  const t = useT();
  const { session, profile, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState(profile?.full_name ?? "");
  const [village, setVillage] = useState(profile?.village ?? "");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(profile?.avatar_url ?? null);
  const [headline, setHeadline] = useState("");
  const [bio, setBio] = useState("");
  const [yearsExperience, setYearsExperience] = useState("0");
  const [callFrom, setCallFrom] = useState("9:00 AM");
  const [callUntil, setCallUntil] = useState("6:00 PM");
  const [allSkills, setAllSkills] = useState<Skill[]>([]);
  const [mySkillIds, setMySkillIds] = useState<Set<number>>(new Set());
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    if (!session) return;
    const [{ data: g }, { data: skills }, { data: gs }] = await Promise.all([
      supabase.from("gurus").select("*").eq("id", session.user.id).maybeSingle(),
      supabase.from("skills").select("*").order("name"),
      supabase.from("guru_skills").select("skill_id").eq("guru_id", session.user.id),
    ]);
    if (g) {
      const gg = g as Guru;
      setBio(gg.bio ?? "");
      setHeadline(gg.headline ?? "");
      setYearsExperience(String(gg.years_experience ?? 0));
      setCallFrom(gg.call_time_from ?? "9:00 AM");
      setCallUntil(gg.call_time_until ?? "6:00 PM");
    }
    setAllSkills((skills as Skill[]) ?? []);
    setMySkillIds(new Set(((gs ?? []) as { skill_id: number }[]).map((r) => r.skill_id)));
  }, [session]);

  useEffect(() => {
    void load();
  }, [load]);

  function toggleSkill(id: number) {
    setMySkillIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function pickPhoto() {
    if (!session) return;
    const url = await pickAndUploadAvatar(session.user.id, setUploading, t);
    if (url) {
      setAvatarUrl(url);
      await refreshProfile();
    }
  }

  async function save() {
    if (!session) return;
    if (!fullName.trim()) {
      Alert.alert(t("common.missing_info"), t("edit.please_name"));
      return;
    }
    setBusy(true);
    try {
      const { error: pErr } = await supabase
        .from("profiles")
        .update({
          full_name: fullName.trim(),
          village: village.trim() || null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", session.user.id);
      if (pErr) {
        Alert.alert(t("common.save_failed"), pErr.message);
        return;
      }
      const { error: gErr } = await supabase.from("gurus").upsert(
        {
          id: session.user.id,
          headline: headline.trim() || null,
          bio: bio.trim() || null,
          years_experience: parseInt(yearsExperience || "0", 10) || 0,
          call_time_from: callFrom,
          call_time_until: callUntil,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" },
      );
      if (gErr) {
        Alert.alert(t("common.save_failed"), gErr.message);
        return;
      }
      await supabase.from("guru_skills").delete().eq("guru_id", session.user.id);
      if (mySkillIds.size > 0) {
        await supabase
          .from("guru_skills")
          .insert(Array.from(mySkillIds).map((skill_id) => ({ guru_id: session.user.id, skill_id })));
      }
      await refreshProfile();
      Alert.alert(t("common.saved"), t("edit.profile_saved"));
      router.back();
    } finally {
      setBusy(false);
    }
  }

  return (
    <ProfileShell
      title={t("edit.title_guru")}
      avatarUrl={avatarUrl}
      onPickPhoto={pickPhoto}
      uploading={uploading}
      onSave={save}
      busy={busy}
      helper={uploading ? t("edit.photo_uploading") : t("edit.photo_upload")}
    >
      <Field label={t("edit.full_name")} value={fullName} onChangeText={setFullName} placeholder={t("edit.full_name_placeholder")} autoCapitalize="words" />
      <Field label={t("edit.village")} value={village} onChangeText={setVillage} placeholder={t("edit.village_placeholder")} autoCapitalize="words" />
      <View style={styles.divider} />
      <Field label={t("edit.headline")} value={headline} onChangeText={setHeadline} placeholder={t("edit.headline_placeholder")} />
      <Field
        label={t("edit.bio_label")}
        value={bio}
        onChangeText={setBio}
        placeholder={t("edit.bio_placeholder")}
        multiline
      />
      <Field
        label={t("edit.years_experience")}
        value={yearsExperience}
        onChangeText={(v: string) => setYearsExperience(v.replace(/[^0-9]/g, ""))}
        placeholder="0"
        keyboardType="number-pad"
      />
      <Text style={styles.label}>{t("edit.skills")}</Text>
      <View style={styles.skillRow}>
        {allSkills.map((s) => {
          const active = mySkillIds.has(s.id);
          return (
            <Pressable
              key={s.id}
              onPress={() => toggleSkill(s.id)}
              style={[styles.skillPill, active && styles.skillPillActive]}
            >
              <Text style={[styles.skillTxt, active && styles.skillTxtActive]}>{s.name}</Text>
              {active ? <Icon name="check_circle" size={16} color={palette.onPrimary} /> : null}
            </Pressable>
          );
        })}
      </View>
      <View style={styles.timeRow}>
        <Field label={t("edit.time_from")} value={callFrom} onChangeText={setCallFrom} placeholder="9:00 AM" />
        <Field label={t("edit.time_until")} value={callUntil} onChangeText={setCallUntil} placeholder="6:00 PM" />
      </View>
    </ProfileShell>
  );
}

// =============================================================================
// Shared layout shell (header, avatar, save button) — NOT shared content
// =============================================================================
function ProfileShell(props: {
  title: string;
  avatarUrl: string | null;
  onPickPhoto: () => void;
  uploading: boolean;
  onSave: () => void;
  busy: boolean;
  helper: string;
  children: React.ReactNode;
}) {
  const t = useT();
  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <Pressable hitSlop={12} onPress={() => router.back()} style={styles.iconBtn}>
          <Icon name="arrow_back" color={palette.onSurface} />
        </Pressable>
        <Text style={styles.headerTitle}>{props.title}</Text>
        <View style={{ width: 44 }} />
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{ padding: spacing.marginMobile, gap: spacing.stackMd, paddingBottom: 120 }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.photoWrap}>
            <Image source={{ uri: props.avatarUrl ?? FALLBACK_AVATAR }} style={styles.photo} contentFit="cover" />
            <Pressable onPress={props.onPickPhoto} disabled={props.uploading} style={styles.photoBtn}>
              <Icon name={props.uploading ? "hourglass_empty" : "photo_camera"} color={palette.onPrimary} size={20} />
            </Pressable>
          </View>
          <Text style={styles.helper}>{props.helper}</Text>
          {props.children}
        </ScrollView>
      </KeyboardAvoidingView>

      <View style={styles.footer}>
        <PillButton label={t("edit.save_profile")} onPress={props.onSave} disabled={props.busy} />
      </View>
    </SafeAreaView>
  );
}

// Shared helper — uploads to avatars/<user-id>/<timestamp>.<ext>, returns public URL.
async function pickAndUploadAvatar(
  userId: string,
  setUploading: (b: boolean) => void,
  t: (k: string, o?: object) => string,
): Promise<string | null> {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (status !== "granted") {
    Alert.alert(t("edit.photo_permission"), t("edit.photo_permission_msg"));
    return null;
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    quality: 0.7,
    allowsEditing: true,
    aspect: [1, 1],
  });
  if (result.canceled || !result.assets[0]) return null;

  setUploading(true);
  try {
    const asset = result.assets[0];
    const fileExt = asset.uri.split(".").pop()?.toLowerCase() ?? "jpg";
    const fileName = `${userId}/${Date.now()}.${fileExt}`;
    const arrayBuffer = await fetch(asset.uri).then((r) => r.arrayBuffer());
    const { error: upErr } = await supabase.storage.from("avatars").upload(fileName, arrayBuffer, {
      contentType: asset.mimeType ?? `image/${fileExt === "jpg" ? "jpeg" : fileExt}`,
      upsert: true,
    });
    if (upErr) {
      Alert.alert(t("common.upload_failed"), upErr.message);
      return null;
    }
    const { data: pub } = supabase.storage.from("avatars").getPublicUrl(fileName);
    const { error: updErr } = await supabase.from("profiles").update({ avatar_url: pub.publicUrl }).eq("id", userId);
    if (updErr) {
      Alert.alert(t("common.save_failed"), updErr.message);
      return null;
    }
    return pub.publicUrl;
  } finally {
    setUploading(false);
  }
}

function Field(props: React.ComponentProps<typeof TextInput> & { label: string }) {
  const { label, multiline, ...rest } = props;
  return (
    <View style={{ flex: 1 }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...rest}
        multiline={multiline}
        placeholderTextColor={palette.outline}
        style={[styles.input, multiline && { minHeight: 120, textAlignVertical: "top", paddingTop: 14 }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: spacing.gutter,
    borderBottomWidth: 1,
    borderBottomColor: palette.outlineVariant,
    backgroundColor: palette.surfaceContainerLowest,
  },
  iconBtn: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  headerTitle: { ...type.headlineMd, color: palette.primary },
  photoWrap: { alignSelf: "center", width: 160, height: 160, borderRadius: 80, ...shadow.card },
  photo: { width: "100%", height: "100%", borderRadius: 80, backgroundColor: palette.primaryContainer },
  photoBtn: {
    position: "absolute",
    right: 6,
    bottom: 6,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: palette.primary,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: palette.surfaceContainerLowest,
  },
  helper: { ...type.labelMd, color: palette.onSurfaceVariant, textAlign: "center" },
  label: { ...type.labelLg, color: palette.onSurfaceVariant, marginBottom: 6 },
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
  studentNote: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: radius.lg,
    backgroundColor: palette.primaryContainer,
  },
  studentNoteTxt: { ...type.bodyMd, color: palette.onPrimary, flex: 1 },
  divider: { height: 1, backgroundColor: palette.outlineVariant, marginVertical: spacing.stackSm },
  skillRow: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  skillPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radius.pill,
    backgroundColor: palette.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
  },
  skillPillActive: { backgroundColor: palette.primary, borderColor: palette.primary },
  skillTxt: { ...type.labelLg, color: palette.onSurfaceVariant },
  skillTxtActive: { color: palette.onPrimary },
  timeRow: { flexDirection: "row", gap: spacing.stackSm },
  footer: {
    padding: spacing.gutter,
    backgroundColor: palette.surfaceContainerLowest,
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
  },
});
