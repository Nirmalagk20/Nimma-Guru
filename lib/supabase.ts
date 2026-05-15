import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  // Surfacing this loudly so the dev sees it in Metro logs — silent failures
  // here lead to confusing "auth doesn't work" reports.
  // eslint-disable-next-line no-console
  console.warn(
    "[supabase] EXPO_PUBLIC_SUPABASE_URL or EXPO_PUBLIC_SUPABASE_ANON_KEY is missing. " +
      "Copy .env.example to .env and fill values from your Supabase project Settings → API.",
  );
}

export const supabase = createClient(SUPABASE_URL ?? "https://missing.supabase.co", SUPABASE_ANON_KEY ?? "missing", {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

export type Role = "student" | "guru";

export type Profile = {
  id: string;
  role: Role;
  full_name: string | null;
  village: string | null;
  avatar_url: string | null;
  preferred_language: "en" | "kn";
};

export type Guru = {
  id: string;
  headline: string | null;
  bio: string | null;
  years_experience: number;
  rating: number;
  student_count: number;
  appreciation_count: number;
  hero_image_url: string | null;
  call_time_from: string | null;
  call_time_until: string | null;
  is_verified: boolean;
};

export type Skill = { id: number; name: string; icon: string | null; category: string | null };

export type ClassRow = {
  id: string;
  guru_id: string;
  title: string;
  description: string | null;
  category: string | null;
  location: string | null;
  scheduled_at: string;
  duration_minutes: number;
  hero_image_url: string | null;
  attendee_count: number;
};

export type Appreciation = {
  id: string;
  guru_id: string;
  student_id: string;
  message: string;
  rating: number | null;
  created_at: string;
};
