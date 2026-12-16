import React from "react";
import { StyleSheet, View, Text, TextInput as RNTextInput } from "react-native";
import type { FieldConfig, Locale } from "../../core/types";
import { getLocalizedText, detectCardNetwork } from "../../core/utils";
import { useTypeformNative } from "../context";

export interface NativeCardInputProps {
  field: FieldConfig;
  value: any;
  onChange: (value: any) => void;
  onSubmitEditing?: () => void;
  returnKeyType?: "done" | "next" | "go" | "search" | "send";
  autoFocus?: boolean;
  lang: Locale;
}

function formatCardDigits(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 19);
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
  onSubmitEditing,
  returnKeyType = "next",
  autoFocus = true,
  lang,
}: NativeCardInputProps) {
  const { theme, translations } = useTypeformNative();
  const enterCardNumberLabel = translations.enterCardNumber;
  const digits = (value ? String(value) : "").replace(/\s/g, "");
  const cardNetwork = detectCardNetwork(digits);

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
        onSubmitEditing={onSubmitEditing}
        returnKeyType={returnKeyType}
        autoFocus={autoFocus}
        keyboardType="number-pad"
        maxLength={23}
        textAlign="center"
      />
      <View style={styles.metaRow}>
        <Text style={[styles.networkText, { color: cardNetwork ? theme.primaryLight : theme.textMuted }]}>
          {cardNetwork ? `${cardNetwork.icon} · ${cardNetwork.name}` : enterCardNumberLabel}
        </Text>
        <Text style={[styles.countText, { color: digits.length >= 13 ? theme.primaryLight : theme.textMuted }]}>
          {digits.length} / {digits.length > 16 ? 19 : 16}
        </Text>
      </View>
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
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
    paddingHorizontal: 4,
  },
  networkText: {
    fontSize: 11,
    fontWeight: "600",
  },
  countText: {
    fontSize: 11,
    fontWeight: "600",
  },
});
