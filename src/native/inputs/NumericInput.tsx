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
  lang: Locale;
}

export default function NumericInput({
  field,
  value,
  answers,
  onChange,
  lang,
}: NativeNumericInputProps) {
  const { theme, translations } = useTypeformNative();

  return (
    <View
      style={[
        styles.container,
        {
          borderBottomColor: theme.border,
        },
      ]}
    >
      {answers.currency ? (
        <Text style={[styles.currencyPrefix, { color: theme.primaryLight }]}>
          {answers.currency}
        </Text>
      ) : null}
      <RNTextInput
        style={[styles.input, { color: theme.text }]}
        placeholder={getLocalizedText(field.placeholder, lang) || translations.numericPlaceholder}
        placeholderTextColor={theme.textMuted}
        value={value !== undefined && value !== null ? String(value) : ""}
        onChangeText={onChange}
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
