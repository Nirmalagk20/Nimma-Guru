import { useEffect } from "react";
import { Tabs, router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Icon } from "../../components/Icon";
import { palette, radius, shadow, spacing, type } from "../../constants/theme";
import { useAuth } from "../../lib/auth";

// Each role gets its own tab set. The list of *files* in app/(tabs)/ is fixed
// (expo-router auto-discovers them), but which appear in the bottom bar — and
// in what order — depends on role.
const STUDENT_TABS = [
  { name: "index",    label: "Home",    icon: "home" },
  { name: "gurus",    label: "Gurus",   icon: "school" },
  { name: "classes",  label: "Classes", icon: "groups" },
  { name: "fame",     label: "Fame",    icon: "workspace_premium" },
  { name: "settings", label: "Settings", icon: "settings" },
] as const;

const GURU_TABS = [
  { name: "index",       label: "Home",       icon: "dashboard" },
  { name: "my-classes",  label: "My Classes", icon: "groups" },
  { name: "fame",        label: "Fame",       icon: "workspace_premium" },
  { name: "settings",    label: "Settings",   icon: "settings" },
] as const;

export default function TabsLayout() {
  const { profile, session, loading } = useAuth();

  // Auth gate: if no session, push to welcome.
  useEffect(() => {
    if (!loading && !session) {
      router.replace("/(auth)/welcome");
    }
  }, [loading, session]);

  const isGuru = profile?.role === "guru";
  const visibleTabs = isGuru ? GURU_TABS : STUDENT_TABS;
  const visibleNames = new Set<string>(visibleTabs.map((t) => t.name));

  return (
    <Tabs
      screenOptions={{ headerShown: false, tabBarStyle: { display: "none" } }}
      tabBar={({ state, navigation }) => {
        // Filter only the routes we actually want to show for this role.
        // state.routes contains every file in (tabs)/, so we look up each tab
        // descriptor in visibleTabs by its route name to keep order/labels.
        return (
          <SafeAreaView edges={["bottom"]} style={styles.safeBar}>
            <View style={styles.bar}>
              {visibleTabs.map((tab) => {
                const route = state.routes.find((r) => r.name === tab.name);
                if (!route) return null;
                const idx = state.routes.indexOf(route);
                const focused = state.index === idx;
                return (
                  <Pressable
                    key={tab.name}
                    hitSlop={6}
                    onPress={() => navigation.navigate(tab.name as never)}
                    style={[styles.tab, focused && styles.tabActive]}
                    android_ripple={{ color: palette.primaryFixed, borderless: true }}
                  >
                    <Icon
                      name={tab.icon}
                      size={24}
                      color={focused ? palette.onSecondaryContainer : palette.onSurfaceVariant}
                    />
                    {focused ? <Text style={styles.label}>{tab.label}</Text> : null}
                  </Pressable>
                );
              })}
            </View>
          </SafeAreaView>
        );
      }}
    >
      {/* Declare every screen so expo-router routes them — only some show in the bar. */}
      <Tabs.Screen name="index" />
      <Tabs.Screen name="gurus" options={{ href: visibleNames.has("gurus") ? undefined : null }} />
      <Tabs.Screen name="classes" options={{ href: visibleNames.has("classes") ? undefined : null }} />
      <Tabs.Screen name="my-classes" options={{ href: visibleNames.has("my-classes") ? undefined : null }} />
      <Tabs.Screen name="fame" />
      <Tabs.Screen name="settings" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  safeBar: { backgroundColor: palette.background },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: spacing.gutter,
    paddingVertical: 8,
    backgroundColor: palette.surfaceContainerLowest,
    margin: spacing.gutter,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    ...shadow.floating,
  },
  tab: {
    minHeight: 48,
    minWidth: 48,
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: radius.pill,
  },
  tabActive: { backgroundColor: palette.secondaryContainer },
  label: { ...type.labelMd, color: palette.onSecondaryContainer, fontWeight: "700" },
});
