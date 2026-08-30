import React from "react";
import { StyleSheet, View, Text } from "react-native";
import type { FieldConfig, DisplayConfig, Locale } from "../../core/types";
import { getLocalizedText } from "../../core/utils";
import { useTypeformNative } from "../context";

export interface NativeReadonlyInputProps {
  field: FieldConfig;
  value: any;
  answers: Record<string, any>;
  lang: Locale;
}

function formatReadonlyValue(
  value: any,
  display?: DisplayConfig,
  answers?: Record<string, any>
): string {
  if (value === null || value === undefined) return "—";
  if (!display) return String(value);

  switch (display.format) {
    case "currency":
      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: display.currencyCode || "INR",
        minimumFractionDigits: 2,
      }).format(Number(value) || 0);
    case "rate":
      return `1 ${answers?.currency || "—"} = ${(Number(value) || 0).toFixed(
        2
      )} INR`;
    case "number":
      return Number(value).toLocaleString();
    case "text":
    default:
      return String(value);
  }
}

export default function ReadonlyInput({
  field,
  value,
  answers,
  lang,
}: NativeReadonlyInputProps) {
  const { theme } = useTypeformNative();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.cardBackground,
          borderColor: theme.border,
        },
      ]}
    >
      <Text style={[styles.valueText, { color: theme.primaryLight }]}>
        {formatReadonlyValue(value, field.display, answers)}
      </Text>
      {field.hint ? (
        <Text style={[styles.hintText, { color: theme.textMuted }]}>
          {getLocalizedText(field.hint, lang)}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    maxWidth: 320,
    paddingVertical: 24,
    paddingHorizontal: 20,
    borderRadius: 20,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 16,
  },
  valueText: {
    fontSize: 28,
    fontWeight: "700",
  },
  hintText: {
    fontSize: 12,
    marginTop: 8,
    textAlign: "center",
  },
});
