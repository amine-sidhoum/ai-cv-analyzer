import type { ComponentProps } from "react";
import { Platform, StatusBar, ViewStyle } from "react-native";
import type { Ionicons } from "@expo/vector-icons";

export type IconName = ComponentProps<typeof Ionicons>["name"];

export const colors = {
  primary: "#4F46E5",
  primaryDark: "#3730A3",
  accent: "#7C3AED",
  bg: "#F4F6FB",
  card: "#FFFFFF",
  text: "#0F172A",
  textMuted: "#64748B",
  border: "#E2E8F0",
  inputBg: "#F8FAFC",
  disabled: "#CBD5E1",
  success: "#16A34A",
  successBg: "#DCFCE7",
  warning: "#D97706",
  warningBg: "#FEF3C7",
  danger: "#DC2626",
  dangerBg: "#FEE2E2",
};

// Dégradé principal de l'application (splash, en-tête, bouton).
export const gradient = ["#4F46E5", "#7C3AED"] as const;

export const radius = { sm: 10, md: 16, lg: 24 };

export const shadow: ViewStyle = Platform.select<ViewStyle>({
  ios: {
    shadowColor: "#1E1B4B",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
  },
  android: { elevation: 4 },
  default: {},
}) as ViewStyle;

// Hauteur de la barre d'état (l'en-tête dégradé passe sous la barre transparente).
export const topInset = Platform.OS === "android" ? (StatusBar.currentHeight ?? 24) : 54;

export type TierInfo = {
  label: string;
  color: string;
  bg: string;
  icon: IconName;
};

// "Low" | "Medium" | "High" renvoyés par le backend -> style d'affichage.
export function tierInfo(tier: string): TierInfo {
  switch (tier) {
    case "High":
      return { label: "Excellent match", color: colors.success, bg: colors.successBg, icon: "checkmark-circle" };
    case "Medium":
      return { label: "Match correct", color: colors.warning, bg: colors.warningBg, icon: "alert-circle" };
    default:
      return { label: "Match faible", color: colors.danger, bg: colors.dangerBg, icon: "close-circle" };
  }
}
