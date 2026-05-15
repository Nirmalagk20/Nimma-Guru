import { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Icon } from "../components/Icon";
import { palette, radius, shadow, spacing, type } from "../constants/theme";
import { useAuth } from "../lib/auth";
import { useT } from "../lib/i18n";

export default function SplashRoute() {
  const t = useT();
  const { session, loading } = useAuth();
  const scale = useRef(new Animated.Value(0.9)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(scale, { toValue: 1, duration: 800, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 1, duration: 600, useNativeDriver: true }),
    ]).start();
  }, [opacity, scale]);

  useEffect(() => {
    if (loading) return;
    const timer = setTimeout(async () => {
      if (session) {
        router.replace("/(tabs)");
        return;
      }
      const seen = await AsyncStorage.getItem("seen-onboarding");
      router.replace(seen ? "/(auth)/welcome" : "/onboarding");
    }, 1800);
    return () => clearTimeout(timer);
  }, [loading, session]);

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[palette.primaryFixed + "30", "transparent"]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      <Animated.View style={[styles.center, { opacity, transform: [{ scale }] }]}>
        <View style={styles.logo}>
          <Icon name="school" size={72} color={palette.onPrimary} />
        </View>
        <Text style={styles.title}>{t("brand.name")}</Text>
        <Text style={styles.tagline}>{t("brand.tagline")}</Text>
        <View style={styles.badge}>
          <Icon name="volunteer_activism" color={palette.secondary} size={20} />
          <Text style={styles.badgeTxt}>VILLAGE WISDOM</Text>
        </View>
      </Animated.View>
      <View style={styles.barWrap}>
        <View style={styles.bar}>
          <View style={styles.barFill} />
        </View>
        <Text style={styles.loading}>{t("common.loading")}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: palette.surfaceBright, padding: spacing.marginMobile },
  center: { alignItems: "center", gap: spacing.stackSm, maxWidth: 360 },
  logo: {
    width: 128,
    height: 128,
    borderRadius: 40,
    backgroundColor: palette.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.stackLg,
    ...shadow.floating,
  },
  title: { ...type.headlineXl, color: palette.primary },
  tagline: { ...type.headlineLg, color: palette.onSurfaceVariant, textAlign: "center" },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: palette.surfaceContainerLow,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    marginTop: spacing.stackLg,
  },
  badgeTxt: { ...type.labelLg, color: palette.onSurfaceVariant, letterSpacing: 2 },
  barWrap: { position: "absolute", bottom: 64, alignItems: "center" },
  bar: { width: 192, height: 6, borderRadius: 3, backgroundColor: palette.surfaceContainerHigh, overflow: "hidden" },
  barFill: { width: "33%", height: "100%", backgroundColor: palette.primaryContainer },
  loading: { ...type.labelMd, color: palette.onSurfaceVariant, opacity: 0.6, marginTop: 12 },
});
