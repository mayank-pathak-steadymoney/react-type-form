import React from "react";
import { StyleSheet, View, Text } from "react-native";
import type { FieldConfig, Locale } from "../../core/types";
import { getLocalizedText, formatDisplayValue } from "../../core/utils";
import { useTypeformNative } from "../context";

export interface NativeReadonlyInputProps {
  field: FieldConfig;
  value: any;
  answers: Record<string, any>;
  lang: Locale;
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
        {formatDisplayValue(value, field.display, lang, answers, undefined, "", field.type, {
          currencyFractionDigits: 2,
          rateDecimals: 2,
        })}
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
