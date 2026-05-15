import { useRef, useState } from "react";
import { Dimensions, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Icon } from "../components/Icon";
import { PillButton } from "../components/PillButton";
import { palette, radius, spacing, type } from "../constants/theme";
import { useT } from "../lib/i18n";

const { width } = Dimensions.get("window");

const slides = [
  {
    key: "1",
    icon: "school",
    bgColor: palette.primaryFixed,
    titleKey: "onboarding.slide1_title",
    subKey: "onboarding.slide1_sub",
  },
  {
    key: "2",
    icon: "history_edu",
    bgColor: palette.secondaryFixed,
    titleKey: "onboarding.slide2_title",
    subKey: "onboarding.slide2_sub",
  },
  {
    key: "3",
    icon: "groups",
    bgColor: palette.tertiaryFixed,
    titleKey: "onboarding.slide3_title",
    subKey: "onboarding.slide3_sub",
  },
];

export default function Onboarding() {
  const t = useT();
  const [page, setPage] = useState(0);
  const ref = useRef<FlatList>(null);

  async function finish() {
    await AsyncStorage.setItem("seen-onboarding", "1");
    router.replace("/(auth)/welcome");
  }

  function next() {
    if (page < slides.length - 1) {
      ref.current?.scrollToIndex({ index: page + 1, animated: true });
      setPage(page + 1);
    } else {
      void finish();
    }
  }

  return (
    <View style={styles.root}>
      <View style={styles.topRow}>
        <Pressable hitSlop={12}>
          <Icon name="menu" size={28} color={palette.onSurfaceVariant} />
        </Pressable>
        <Text style={styles.brand}>{t("brand.name")}</Text>
        <Pressable hitSlop={12}>
          <Icon name="record_voice_over" size={28} color={palette.secondary} />
        </Pressable>
      </View>

      <FlatList
        ref={ref}
        data={slides}
        keyExtractor={(s) => s.key}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width))}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            <View style={[styles.hero, { backgroundColor: item.bgColor }]}>
              <Icon name={item.icon} size={120} color={palette.primary} />
            </View>
            <Text style={styles.title}>{t(item.titleKey)}</Text>
            <Text style={styles.sub}>{t(item.subKey)}</Text>
          </View>
        )}
      />

      <View style={styles.dots}>
        {slides.map((_, i) => (
          <View key={i} style={[styles.dot, i === page && styles.dotActive]} />
        ))}
      </View>

      <View style={styles.bottomRow}>
        <PillButton label={t("common.skip")} variant="ghost" onPress={finish} style={{ flex: 1 }} />
        <PillButton
          label={page === slides.length - 1 ? "Get Started" : t("common.next")}
          iconRight="arrow_forward"
          onPress={next}
          style={{ flex: 1 }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.background, paddingTop: 60 },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.marginMobile,
    paddingBottom: spacing.stackMd,
  },
  brand: { ...type.headlineMd, color: palette.primary },
  slide: { alignItems: "center", paddingHorizontal: spacing.marginMobile, gap: spacing.stackMd, paddingTop: spacing.stackLg },
  hero: {
    width: 280,
    height: 280,
    borderRadius: radius.xxl,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { ...type.headlineXl, color: palette.primary, textAlign: "center" },
  sub: { ...type.bodyLg, color: palette.onSurfaceVariant, textAlign: "center", maxWidth: 320 },
  dots: { flexDirection: "row", gap: 8, justifyContent: "center", marginVertical: spacing.stackMd },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: palette.outlineVariant },
  dotActive: { width: 28, backgroundColor: palette.primary },
  bottomRow: {
    flexDirection: "row",
    gap: spacing.stackSm,
    paddingHorizontal: spacing.marginMobile,
    paddingBottom: spacing.stackLg,
  },
});
