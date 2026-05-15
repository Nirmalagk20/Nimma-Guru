import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import * as Linking from "expo-linking";
import type { Session } from "@supabase/supabase-js";
import { supabase, type Profile, type Role } from "./supabase";

// Supabase emails contain a redirect that lands on `<scheme>://...#access_token=...`.
// expo-linking gives us the URL; this helper turns it into a session.
async function consumeAuthDeepLink(url: string | null): Promise<void> {
  if (!url) return;
  const parsed = Linking.parse(url);
  const params = (parsed.queryParams ?? {}) as Record<string, string | undefined>;
  // Fragment-style links (#access_token=...) — older Supabase / implicit flow.
  const fragment = url.includes("#") ? url.substring(url.indexOf("#") + 1) : "";
  const frag = new URLSearchParams(fragment);
  const access_token = params.access_token ?? frag.get("access_token") ?? undefined;
  const refresh_token = params.refresh_token ?? frag.get("refresh_token") ?? undefined;
  if (access_token && refresh_token) {
    await supabase.auth.setSession({ access_token, refresh_token });
    return;
  }
  // PKCE-style links (?code=...) — current Supabase default.
  const code = params.code;
  if (code) {
    await supabase.auth.exchangeCodeForSession(code);
  }
}

type AuthState = {
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (args: { email: string; password: string; fullName: string; role: Role }) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

const AuthCtx = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session ?? null);
      setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s ?? null);
    });
    // Handle email-confirm / magic-link callbacks (both cold-start and warm).
    Linking.getInitialURL().then(consumeAuthDeepLink).catch(() => {});
    const linkSub = Linking.addEventListener("url", ({ url }) => {
      void consumeAuthDeepLink(url);
    });
    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
      linkSub.remove();
    };
  }, []);

  useEffect(() => {
    if (!session?.user) {
      setProfile(null);
      return;
    }
    void loadProfile(session.user.id);
  }, [session?.user?.id]);

  async function loadProfile(userId: string) {
    const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
    if (error) {
      // eslint-disable-next-line no-console
      console.warn("[auth] load profile failed", error.message);
      return;
    }
    setProfile((data as Profile) ?? null);
  }

  const value = useMemo<AuthState>(
    () => ({
      session,
      profile,
      loading,
      async signIn(email, password) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        return { error: error?.message ?? null };
      },
      async signUp({ email, password, fullName, role }) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName, role },
            // Supabase pastes this into the confirm-email link. With this set
            // and the same URL added to "Redirect URLs" in the dashboard, the
            // link opens the app instead of localhost.
            emailRedirectTo: Linking.createURL("auth-callback"),
          },
        });
        return { error: error?.message ?? null };
      },
      async signOut() {
        await supabase.auth.signOut();
      },
      async refreshProfile() {
        if (session?.user) await loadProfile(session.user.id);
      },
    }),
    [session, profile, loading],
  );

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
