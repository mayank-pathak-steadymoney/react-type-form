import React from "react";
import { StyleSheet, View, Text } from "react-native";
import TextInput from "./inputs/TextInput";
import NumericInput from "./inputs/NumericInput";
import CardInput from "./inputs/CardInput";
import DatePicker from "./inputs/DatePicker";
import PickerSelect from "./inputs/PickerSelect";
import ChoiceInput from "./inputs/ChoiceInput";
import TabInput from "./inputs/TabInput";
import AddressInput from "./inputs/AddressInput";
import ReadonlyInput from "./inputs/ReadonlyInput";
import UploadInput from "./inputs/UploadInput";
import type { FieldConfig, OptionConfig, Locale } from "../core/types";
import { getLocalizedText } from "../core/utils";
import { useTypeformNative } from "./context";

export interface NativeQuestionRendererProps {
  field: FieldConfig;
  fieldKey: string;
  value: any;
  answers: Record<string, any>;
  resolvedOptions: OptionConfig[];
  error: string | null;
  resolvedDescription?: string;
  label?: string;
  onChange: (value: any) => void;
  onAutoAdvance: () => void;
  lang: Locale;
}

export default function QuestionRenderer({
  field,
  fieldKey,
  value,
  answers,
  resolvedOptions,
  error,
  resolvedDescription,
  label,
  onChange,
  onAutoAdvance,
  lang,
}: NativeQuestionRendererProps) {
  const { theme } = useTypeformNative();
  const displayLabel = label || getLocalizedText(field.label, lang);

  return (
    <View key={fieldKey} style={styles.container}>
      {/* Question Title */}
      <Text style={[styles.title, { color: theme.text }]}>
        {displayLabel}
      </Text>

      {/* Description */}
      {resolvedDescription ? (
        <Text style={[styles.description, { color: theme.textSecondary }]}>
          {resolvedDescription}
        </Text>
      ) : null}

      {/* Input Field */}
      <View style={styles.inputWrapper}>
        {field.type === "tab" && (
          <TabInput
            field={field}
            value={value}
            resolvedOptions={resolvedOptions}
            onChange={onChange}
            lang={lang}
          />
        )}

        {field.type === "choice" && (
          <ChoiceInput
            field={field}
            value={value}
            resolvedOptions={resolvedOptions}
            onChange={onChange}
            onAutoAdvance={onAutoAdvance}
            lang={lang}
          />
        )}

        {field.type === "dropdown" && (
          <PickerSelect
            options={resolvedOptions}
            value={value}
            placeholder={getLocalizedText(field.placeholder, lang)}
            lang={lang}
            onChange={(val: any) => {
              onChange(val);
              if (field.autoAdvance) {
                onAutoAdvance();
              }
            }}
          />
        )}

        {field.type === "numeric" && (
          <NumericInput
            field={field}
            value={value}
            answers={answers}
            onChange={onChange}
            lang={lang}
          />
        )}

        {field.type === "text" && (
          <TextInput
            field={field}
            value={value}
            onChange={onChange}
            lang={lang}
          />
        )}

        {field.type === "date" && (
          <DatePicker
            field={field}
            value={value ?? ""}
            onChange={onChange}
            lang={lang}
          />
        )}

        {field.type === "address" && (
          <AddressInput
            field={field}
            value={value ?? ""}
            onChange={onChange}
            lang={lang}
          />
        )}

        {field.type === "card" && (
          <CardInput
            field={field}
            value={value}
            onChange={onChange}
            lang={lang}
          />
        )}

        {field.type === "readonly" && (
          <ReadonlyInput
            field={field}
            value={value}
            answers={answers}
            lang={lang}
          />
        )}

        {field.type === "upload" && (
          <UploadInput
            field={field}
            value={value}
            onChange={onChange}
            lang={lang}
          />
        )}
      </View>

      {/* Hint */}
      {getLocalizedText(field.hint, lang) && field.type !== "readonly" ? (
        <Text style={[styles.hint, { color: theme.textMuted }]}>
          {getLocalizedText(field.hint, lang)}
        </Text>
      ) : null}

      {/* Validation Error */}
      {error ? (
        <View style={[styles.errorContainer, { backgroundColor: theme.errorBackground, borderColor: theme.error }]}>
          <Text style={[styles.errorText, { color: theme.error }]}>
            ⚠ {error}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 8,
  },
  description: {
    fontSize: 13,
    textAlign: "center",
    marginBottom: 12,
    maxWidth: 320,
    lineHeight: 18,
  },
  inputWrapper: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
  },
  hint: {
    fontSize: 12,
    textAlign: "center",
    marginTop: 8,
    maxWidth: 300,
  },
  errorContainer: {
    marginTop: 14,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  errorText: {
    fontSize: 12,
    fontWeight: "600",
  },
});
