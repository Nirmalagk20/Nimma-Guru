// Design tokens lifted verbatim from D:\MobileAPP\Frontend\splash_screen\code.html
// Material Design 3 inspired palette. The HTML mockups are the source of truth —
// if a color disagrees, update here, not in screens.

export const palette = {
  // Brand
  primary: "#0a6136",
  primaryContainer: "#2d7a4d",
  primaryFixed: "#a5f4bc",
  primaryFixedDim: "#8ad7a2",
  onPrimary: "#ffffff",
  onPrimaryContainer: "#b8ffcb",
  onPrimaryFixed: "#00210f",
  onPrimaryFixedVariant: "#00522c",
  inversePrimary: "#8ad7a2",
  surfaceTint: "#1c6c40",

  // Secondary (warm orange — accents, CTAs, audio prompts)
  secondary: "#934b00",
  secondaryContainer: "#fc943b",
  secondaryFixed: "#ffdcc4",
  secondaryFixedDim: "#ffb781",
  onSecondary: "#ffffff",
  onSecondaryContainer: "#683300",
  onSecondaryFixed: "#301400",
  onSecondaryFixedVariant: "#703800",

  // Tertiary (earthy brown — illustrations, accents)
  tertiary: "#6b4e31",
  tertiaryContainer: "#866647",
  tertiaryFixed: "#ffdcbe",
  tertiaryFixedDim: "#e7bf9b",
  onTertiary: "#ffffff",
  onTertiaryContainer: "#ffebdc",
  onTertiaryFixed: "#2b1701",
  onTertiaryFixedVariant: "#5d4125",

  // Surfaces
  background: "#f7faf4",
  surface: "#f7faf4",
  surfaceBright: "#f7faf4",
  surfaceDim: "#d7dbd5",
  surfaceVariant: "#e0e4dd",
  surfaceContainerLowest: "#ffffff",
  surfaceContainerLow: "#f1f5ee",
  surfaceContainer: "#ebefe8",
  surfaceContainerHigh: "#e6e9e3",
  surfaceContainerHighest: "#e0e4dd",
  inverseSurface: "#2d312d",
  inverseOnSurface: "#eef2eb",

  // Text / on-surface
  onBackground: "#181d19",
  onSurface: "#181d19",
  onSurfaceVariant: "#404941",
  outline: "#707a70",
  outlineVariant: "#bfc9be",

  // Status
  error: "#ba1a1a",
  errorContainer: "#ffdad6",
  onError: "#ffffff",
  onErrorContainer: "#93000a",

  // Medals (Wall of Fame podium)
  gold: "#FFD700",
  silver: "#C0C0C0",
  bronze: "#CD7F32",
};

export const spacing = {
  unit: 8,
  stackSm: 12,
  gutter: 16,
  stackMd: 24,
  marginMobile: 24,
  stackLg: 40,
  touchTargetMin: 56,
};

export const radius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  xxl: 20,
  pill: 9999,
};

// Sized as in the HTML mockups (px values, no scaling). Use the fonts loaded by
// expo-font in app/_layout.tsx: Lexend for headlines, PlusJakartaSans for body.
export const type = {
  headlineXl: {
    fontFamily: "Lexend_700Bold",
    fontSize: 32,
    lineHeight: 40,
    fontWeight: "700" as const,
  },
  headlineLg: {
    fontFamily: "Lexend_600SemiBold",
    fontSize: 26,
    lineHeight: 34,
    fontWeight: "600" as const,
  },
  headlineMd: {
    fontFamily: "Lexend_600SemiBold",
    fontSize: 22,
    lineHeight: 28,
    fontWeight: "600" as const,
  },
  bodyLg: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 18,
    lineHeight: 28,
    fontWeight: "400" as const,
  },
  bodyMd: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "400" as const,
  },
  labelLg: {
    fontFamily: "PlusJakartaSans_600SemiBold",
    fontSize: 16,
    lineHeight: 20,
    letterSpacing: 0.5,
    fontWeight: "600" as const,
  },
  labelMd: {
    fontFamily: "PlusJakartaSans_500Medium",
    fontSize: 14,
    lineHeight: 18,
    fontWeight: "500" as const,
  },
};

export const shadow = {
  card: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  floating: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
};

export const theme = {
  colors: palette,
  spacing,
  radius,
  type,
  shadow,
};

export type Theme = typeof theme;

// Re-export legacy names so the Expo Router scaffold's demo helpers compile
// until we replace those components. Safe to remove after demo files are gone.
export const Colors = {
  light: {
    text: palette.onBackground,
    background: palette.background,
    tint: palette.primary,
    icon: palette.onSurfaceVariant,
    tabIconDefault: palette.onSurfaceVariant,
    tabIconSelected: palette.primary,
  },
  dark: {
    text: palette.inverseOnSurface,
    background: palette.inverseSurface,
    tint: palette.primaryFixedDim,
    icon: palette.outlineVariant,
    tabIconDefault: palette.outlineVariant,
    tabIconSelected: palette.primaryFixedDim,
  },
};
export const Fonts = { sans: "PlusJakartaSans_400Regular", serif: "Lexend_600SemiBold", rounded: "Lexend_600SemiBold", mono: "monospace" };
