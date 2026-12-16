import React from "react";
import { StyleSheet, View, TextInput as RNTextInput } from "react-native";
import type { FieldConfig, Locale } from "../../core/types";
import { getLocalizedText } from "../../core/utils";
import { useTypeformNative } from "../context";

export interface NativeDatePickerProps {
  field: FieldConfig;
  value: string;
  onChange: (value: string) => void;
  onSubmitEditing?: () => void;
  returnKeyType?: "done" | "next" | "go" | "search" | "send";
  autoFocus?: boolean;
  lang: Locale;
}

export default function DatePicker({
  field,
  value,
  onChange,
  onSubmitEditing,
  returnKeyType = "next",
  autoFocus = true,
  lang,
}: NativeDatePickerProps) {
  const { theme, translations } = useTypeformNative();

  const handleTextChange = (text: string) => {
    let raw = text.replace(/[^\d]/g, "");
    if (raw.length > 8) raw = raw.slice(0, 8);

    let formatted = raw;
    if (raw.length > 4) {
      formatted = `${raw.slice(0, 2)}/${raw.slice(2, 4)}/${raw.slice(4)}`;
    } else if (raw.length > 2) {
      formatted = `${raw.slice(0, 2)}/${raw.slice(2)}`;
    }

    onChange(formatted);
  };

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
        placeholder={getLocalizedText(field.placeholder, lang) || translations.datePlaceholder}
        placeholderTextColor={theme.textMuted}
        value={value ?? ""}
        onChangeText={handleTextChange}
        onSubmitEditing={onSubmitEditing}
        returnKeyType={returnKeyType}
        autoFocus={autoFocus}
        keyboardType="number-pad"
        maxLength={10}
        textAlign="center"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    maxWidth: 260,
    marginVertical: 16,
  },
  input: {
    width: "100%",
    borderBottomWidth: 2,
    fontSize: 24,
    fontWeight: "600",
    letterSpacing: 2,
    paddingVertical: 12,
    textAlign: "center",
  },
});
