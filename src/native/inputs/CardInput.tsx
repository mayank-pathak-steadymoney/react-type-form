import React from "react";
import { StyleSheet, View, Text, TextInput as RNTextInput } from "react-native";
import type { FieldConfig, Locale } from "../../core/types";
import { getLocalizedText } from "../../core/utils";
import { useTypeformNative } from "../context";

export interface NativeCardInputProps {
  field: FieldConfig;
  value: any;
  onChange: (value: any) => void;
  lang: Locale;
}

function formatCardDigits(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 16);
  const parts = [];
  for (let i = 0; i < digits.length; i += 4) {
    parts.push(digits.substring(i, i + 4));
  }
  return parts.join(" ");
}

export default function CardInput({
  field,
  value,
  onChange,
  lang,
}: NativeCardInputProps) {
  const { theme, translations } = useTypeformNative();
  const enterCardNumberLabel = translations?.typeform?.enterCardNumber || "Enter Card Number";

  return (
    <View style={styles.container}>
      <RNTextInput
        style={[
          styles.input,
          {
            color: theme.text,
            borderBottomColor: theme.border,
          },
        ]}
        placeholder={getLocalizedText(field.placeholder, lang) || enterCardNumberLabel}
        placeholderTextColor={theme.textMuted}
        value={value ? String(value) : ""}
        onChangeText={(text) => {
          const formatted = formatCardDigits(text);
          onChange(formatted);
        }}
        keyboardType="number-pad"
        maxLength={19}
        textAlign="center"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    maxWidth: 320,
    marginVertical: 16,
  },
  input: {
    width: "100%",
    borderBottomWidth: 2,
    fontSize: 22,
    fontWeight: "600",
    letterSpacing: 2,
    paddingVertical: 12,
    textAlign: "center",
  },
});
