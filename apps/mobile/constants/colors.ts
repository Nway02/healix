/**
 * Healix palette. One brand color, neutral greys, and red kept only for emergencies and errors.
 */
export const Colors = {
  primary: "#0B4F55",
  primaryDark: "#083C41",
  primaryLight: "#E7F0F0",

  bg: "#FFFFFF",
  surface: "#FFFFFF",
  surfaceAlt: "#F3F5F5",
  border: "#DDE3E3",
  borderStrong: "#8A9797",

  text: "#14201F",
  textSecondary: "#3E4B4B",
  textMuted: "#5C6A6A",

  onPrimary: "#FFFFFF",
  onPrimaryMuted: "#C4DADB",

  danger: "#B3261E",
  dangerLight: "#FBECEA",
} as const;

export const Fonts = {
  regular: "Inter_400Regular",
  medium: "Inter_500Medium",
  semibold: "Inter_600SemiBold",
} as const;

export default Colors;
