import React from "react";
import { StyleSheet, TextInput as RNTextInput } from "react-native";
import type { FieldConfig, Locale } from "../../core/types";
import { getLocalizedText } from "../../core/utils";
import { useTypeformNative } from "../context";

export interface NativeTextInputProps {
  field: FieldConfig;
  value: any;
  onChange: (value: any) => void;
  onSubmitEditing?: () => void;
  returnKeyType?: "done" | "next" | "go" | "search" | "send";
  autoFocus?: boolean;
  lang: Locale;
}

export default function TextInput({
  field,
  value,
  onChange,
  onSubmitEditing,
  returnKeyType = "next",
  autoFocus = true,
  lang,
}: NativeTextInputProps) {
  const { theme } = useTypeformNative();
  const isCharactersUpper = field.autoCapitalize === "characters";
  const displayValue =
    value == null ? "" : isCharactersUpper ? String(value).toUpperCase() : String(value);

  let autoCap: "none" | "sentences" | "words" | "characters" = "none";
  if (field.autoCapitalize) {
    autoCap = field.autoCapitalize;
  }

  return (
    <RNTextInput
      style={[
        styles.input,
        {
          color: theme.text,
          borderBottomColor: theme.border,
        },
      ]}
      placeholder={getLocalizedText(field.placeholder, lang)}
      placeholderTextColor={theme.textMuted}
      value={displayValue}
      onChangeText={(text) => {
        const val = isCharactersUpper ? text.toUpperCase() : text;
        onChange(val);
      }}
      onSubmitEditing={onSubmitEditing}
      returnKeyType={returnKeyType}
      autoFocus={autoFocus}
      autoCapitalize={autoCap}
      autoCorrect={!isCharactersUpper}
      maxLength={field.validation?.maxLength}
      textAlign="center"
    />
  );
}

const styles = StyleSheet.create({
  input: {
    width: "100%",
    maxWidth: 320,
    borderBottomWidth: 2,
    fontSize: 24,
    fontWeight: "500",
    paddingVertical: 12,
    paddingHorizontal: 8,
    marginVertical: 16,
    textAlign: "center",
  },
});
