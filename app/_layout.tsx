import { useEffect } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import "react-native-reanimated";
import "react-native-url-polyfill/auto";
import { useFonts as useLexend, Lexend_600SemiBold, Lexend_700Bold } from "@expo-google-fonts/lexend";
import {
  useFonts as useJakarta,
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
} from "@expo-google-fonts/plus-jakarta-sans";
import { AuthProvider } from "../lib/auth";
import { LocaleProvider } from "../lib/i18n";

SplashScreen.preventAutoHideAsync().catch(() => {});

export const unstable_settings = { anchor: "index" };

export default function RootLayout() {
  const [lexLoaded] = useLexend({ Lexend_600SemiBold, Lexend_700Bold });
  const [jakLoaded] = useJakarta({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
  });

  useEffect(() => {
    if (lexLoaded && jakLoaded) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [lexLoaded, jakLoaded]);

  if (!lexLoaded || !jakLoaded) return null;

  return (
    <LocaleProvider>
      <AuthProvider>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "#f7faf4" } }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="onboarding" />
          <Stack.Screen name="(auth)/welcome" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="guru/[id]" options={{ presentation: "card", animation: "slide_from_right" }} />
          <Stack.Screen name="edit-profile" options={{ presentation: "modal" }} />
          <Stack.Screen name="appreciation" options={{ presentation: "modal" }} />
        </Stack>
        <StatusBar style="dark" />
      </AuthProvider>
    </LocaleProvider>
  );
}
