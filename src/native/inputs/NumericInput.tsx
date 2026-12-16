import React from "react";
import { StyleSheet, View, Text, TextInput as RNTextInput } from "react-native";
import type { FieldConfig, Locale } from "../../core/types";
import { getLocalizedText } from "../../core/utils";
import { useTypeformNative } from "../context";

export interface NativeNumericInputProps {
  field: FieldConfig;
  value: any;
  answers: Record<string, any>;
  onChange: (value: any) => void;
  onSubmitEditing?: () => void;
  returnKeyType?: "done" | "next" | "go" | "search" | "send";
  autoFocus?: boolean;
  lang: Locale;
}

export default function NumericInput({
  field,
  value,
  answers,
  onChange,
  onSubmitEditing,
  returnKeyType = "next",
  autoFocus = true,
  lang,
}: NativeNumericInputProps) {
  const { theme, translations } = useTypeformNative();

  const prefixRaw = field.display?.prefixField
    ? answers?.[field.display.prefixField]
    : field.display?.prefix
      ? getLocalizedText(field.display.prefix, lang)
      : field.display?.currencyCode;
  const prefixText =
    prefixRaw !== undefined && prefixRaw !== null && String(prefixRaw).trim() !== ""
      ? String(prefixRaw)
      : "";

  return (
    <View
      style={[
        styles.container,
        {
          borderBottomColor: theme.border,
        },
      ]}
    >
      {prefixText ? (
        <Text style={[styles.currencyPrefix, { color: theme.primaryLight }]}>
          {prefixText}
        </Text>
      ) : null}
      <RNTextInput
        style={[styles.input, { color: theme.text }]}
        placeholder={getLocalizedText(field.placeholder, lang) || translations.numericPlaceholder}
        placeholderTextColor={theme.textMuted}
        value={value !== undefined && value !== null ? String(value) : ""}
        onChangeText={onChange}
        onSubmitEditing={onSubmitEditing}
        returnKeyType={returnKeyType}
        autoFocus={autoFocus}
        keyboardType="numeric"
        textAlign="center"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    maxWidth: 280,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderBottomWidth: 2,
    marginVertical: 16,
  },
  currencyPrefix: {
    fontSize: 24,
    fontWeight: "700",
    marginRight: 6,
  },
  input: {
    flex: 1,
    fontSize: 28,
    fontWeight: "600",
    paddingVertical: 10,
    textAlign: "center",
  },
});
