# Nimma Guru — Expo + Supabase

A community mentorship app connecting retired professionals (Gurus) with village students for free weekend classes at the Samudaya Bhavana. Built with **Expo Router** + **React Native** + **Supabase** (Postgres, Auth, real-time).

---

## 1. One-time setup

### 1a. Install JS deps

```powershell
cd D:\MobileAPP\Frontend\nimma-guru-expo
npm install
```

### 1b. Create your Supabase project (~5 min)

1. Go to <https://supabase.com> and sign in (GitHub is fastest).
2. Click **New project**. Give it a name (e.g. `nimma-guru`), set a database password, pick a nearby region (e.g. `Mumbai`).
3. Wait ~2 minutes for the project to provision.
4. In the left sidebar, open **SQL Editor**. Click **New query**.
5. Open `supabase/schema.sql` in this repo, copy the **entire** file, paste it into the SQL editor, and click **Run**. It creates the tables, RLS policies, triggers, and seeds the `skills` list.
6. Go to **Authentication → Providers → Email**. Make sure **Enable Email provider** is on. For local dev, you can also turn **Confirm email** OFF so signup works without an inbox round-trip — turn it back on before production.
7. Open **Settings → API** in the sidebar. Copy:
   - **Project URL** (looks like `https://xxxxx.supabase.co`)
   - The **anon / public** key (the long `eyJhbGc...` string, *not* the service_role key)

### 1c. Wire your keys

Copy `.env.example` to `.env` and fill in the two values:

```powershell
copy .env.example .env
notepad .env
```

```env
EXPO_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...your-anon-key...
```

### 1d. Add data

The project ships with **no demo users / classes / appreciations** in the repo — the codebase is purely the app. To populate the database, either:

- Sign up real Gurus and Students through the app; they fill their own profiles via Edit Profile, then create classes from the dashboard.
- Or paste seed SQL into the SQL Editor (request from your developer / AI assistant when you want quick demo content).

---

## 2. Run the app

### Phone (Expo Go) — fastest path

```powershell
npx expo start
```

1. Install **Expo Go** on your phone (Play Store / App Store).
2. Connect your phone to the **same Wi-Fi** as this PC.
3. Scan the QR code shown in the terminal, or open the link printed below it (`exp://<your-ip>:8081`).

If you're on a different network than the PC (or behind a strict firewall), use tunnel mode — slower first load, works anywhere:

```powershell
npx expo start --tunnel
```

### Android emulator

```powershell
npx expo start --android
```

Needs Android Studio + a configured AVD already running.

---

## 3. App flow

```
Splash (1.8s) ─▶ Onboarding ─▶ Welcome/Login ─▶ (Tabs)
                                                  ├─ Home          (greeting, search, nearby Gurus, upcoming classes, fame highlight, thank-yous)
                                                  ├─ Gurus         (full mentor directory + skill filter chips)
                                                  ├─ Classes       (community session feed + Join)
                                                  ├─ Fame          (gold/silver/bronze podium + ranked list)
                                                  └─ Settings      (Kannada/English toggle, display prefs, logout)

Overlays / modals:
  /guru/[id]       ─ Guru profile (bio, skills, sessions, appreciations, sticky Register/Thank)
  /edit-profile    ─ Edit your Guru profile (skills, bio, photo, availability)
  /appreciation    ─ Send a thank-you note (live preview card)
```

---

## 4. Folder map

```
nimma-guru-expo/
├─ app/                       expo-router file-based routes
│  ├─ _layout.tsx             root: fonts + AuthProvider
│  ├─ index.tsx               splash screen + auto-redirect
│  ├─ onboarding.tsx          3-slide carousel
│  ├─ (auth)/welcome.tsx      role pick + email/password sign-in/up
│  ├─ (tabs)/_layout.tsx      custom pill-style bottom nav
│  ├─ (tabs)/index.tsx        Home
│  ├─ (tabs)/gurus.tsx        Find a Guru
│  ├─ (tabs)/classes.tsx      Village Classes
│  ├─ (tabs)/fame.tsx         Wall of Fame
│  ├─ (tabs)/settings.tsx     Settings + i18n
│  ├─ guru/[id].tsx           Guru profile detail
│  ├─ edit-profile.tsx        Edit Guru Profile (modal)
│  └─ appreciation.tsx        Send Appreciation (modal)
├─ components/                Reusable UI primitives (MentorCard, ClassCard, ...)
├─ constants/theme.ts         Design tokens ported from /Frontend/splash_screen/code.html
├─ lib/
│  ├─ supabase.ts             Supabase client + table type definitions
│  ├─ auth.tsx                AuthProvider + useAuth hook
│  └─ i18n.ts                 English + Kannada string bundles
├─ supabase/schema.sql        Run this once in Supabase SQL Editor
├─ .env                       Your Supabase URL + anon key (gitignored)
└─ .env.example               Template
```

The HTML mockups in sibling folders (`/Frontend/home/`, `/Frontend/welcome_login/`, ...) are the visual source of truth — refer to them when adjusting screens.

---

## 5. Common commands

```powershell
npx expo start            # Dev server + QR
npx expo start --tunnel   # Same, over the public tunnel
npx expo start -c         # Reset Metro cache
npx tsc --noEmit          # TypeScript check
npm run lint              # ESLint
```

---

## 6. Troubleshooting

- **"Missing EXPO_PUBLIC_SUPABASE_URL"** in Metro logs → `.env` is not loaded. Restart `expo start` after editing `.env` (env vars are baked at start time).
- **Sign-up succeeds but profile is empty** → make sure you ran the full `schema.sql`. The `handle_new_user` trigger is what copies `email` and metadata into `public.profiles`.
- **Empty lists everywhere** → see step 1d above. Real data appears once `gurus` / `classes` / `appreciations` rows exist.
- **"Permission denied" on a query** → check the RLS policies in `schema.sql`. By default authenticated users can `read` everything but only modify their own rows.
- **Port 8081 already in use** → another Metro instance is hanging. `Get-NetTCPConnection -LocalPort 8081 | Select-Object OwningProcess` then `Stop-Process -Id <pid> -Force`.

---

## 7. What's intentionally stubbed

- **Audio "Listen to instructions" FAB** is a styled placeholder — wire `expo-speech` (TTS) or `expo-audio` (pre-recorded clip per screen) when you want it functional.
- **Profile photo upload** in `edit-profile.tsx` doesn't pick from camera yet. Wire `expo-image-picker` + Supabase Storage (`avatars` bucket) to make it real.
- **Dark mode / high-contrast / text-size sliders** in Settings hold state but don't yet propagate into `theme.ts`. Wire a `ThemeContext` and pass adjusted tokens into the StyleSheet calls.
- **Kannada i18n** has the full string bundle but only Settings live-switches today. Wrap each screen's static strings in `t(...)` when polishing the Kannada experience.
