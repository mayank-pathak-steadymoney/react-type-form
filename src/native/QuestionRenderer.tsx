import React, { useEffect, useState } from "react";
import { StyleSheet, View, Text, TouchableOpacity, Linking } from "react-native";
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
import { getLocalizedText, sanitizeHelpUrl } from "../core/utils";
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
  onSubmitEditing?: () => void;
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
  onSubmitEditing,
  lang,
}: NativeQuestionRendererProps) {
  const { theme, onOpenUrl } = useTypeformNative();
  const displayLabel = label || getLocalizedText(field.label, lang);
  const safeHelpUrl = sanitizeHelpUrl(getLocalizedText(field.helpUrl, lang));
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    setShowHelp(false);
    if (!safeHelpUrl) return;
    const timer = setTimeout(() => {
      setShowHelp(true);
    }, 2000);
    return () => clearTimeout(timer);
  }, [fieldKey, value, safeHelpUrl]);

  const handleOpenHelp = () => {
    if (!safeHelpUrl) return;
    if (onOpenUrl) {
      onOpenUrl(safeHelpUrl);
    } else {
      void Linking.openURL(safeHelpUrl);
    }
  };

  return (
    <View key={fieldKey} style={styles.container}>
      {/* Question Title */}
      <View style={styles.titleRow}>
        <Text style={[styles.title, { color: theme.text }]}>
          {displayLabel}
        </Text>
        {safeHelpUrl && showHelp ? (
          <TouchableOpacity
            onPress={handleOpenHelp}
            accessibilityLabel="Open help link"
            style={[
              styles.helpButton,
              {
                borderColor: `${theme.primaryLight}40`,
                backgroundColor: `${theme.primaryLight}12`,
              },
            ]}
          >
            <Text style={[styles.helpButtonText, { color: theme.primaryLight }]}>?</Text>
          </TouchableOpacity>
        ) : null}
      </View>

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
            onSubmitEditing={onSubmitEditing}
            lang={lang}
          />
        )}

        {field.type === "text" && (
          <TextInput
            field={field}
            value={value}
            onChange={onChange}
            onSubmitEditing={onSubmitEditing}
            lang={lang}
          />
        )}

        {field.type === "date" && (
          <DatePicker
            field={field}
            value={value ?? ""}
            onChange={onChange}
            onSubmitEditing={onSubmitEditing}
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
            onSubmitEditing={onSubmitEditing}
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
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
  },
  helpButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  helpButtonText: {
    fontSize: 15,
    fontWeight: "700",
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
