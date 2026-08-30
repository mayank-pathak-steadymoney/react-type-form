export interface TypeformTheme {
  primary: string;
  primaryLight: string;
  background: string;
  cardBackground: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  error: string;
  errorBackground: string;
  success: string;
}

export const DEFAULT_TYPEFORM_THEME: TypeformTheme = {
  primary: "#1B4332",
  primaryLight: "#2D6A4F",
  background: "#FFFFFF",
  cardBackground: "#F8F9FA",
  text: "#1A1A1A",
  textSecondary: "rgba(26,26,26,0.65)",
  textMuted: "rgba(26,26,26,0.40)",
  border: "rgba(0,0,0,0.08)",
  error: "#D32F2F",
  errorBackground: "#FFEBEE",
  success: "#2E7D32",
};
