import React from "react";
import { StyleSheet, View, Text, TouchableOpacity } from "react-native";
import type { FieldConfig, OptionConfig, Locale } from "../../core/types";
import { getLocalizedText } from "../../core/utils";
import { useTypeformNative } from "../context";

export interface NativeChoiceInputProps {
  field: FieldConfig;
  value: any;
  resolvedOptions: OptionConfig[];
  onChange: (value: any) => void;
  onAutoAdvance: () => void;
  lang: Locale;
}

export default function ChoiceInput({
  field,
  value,
  resolvedOptions,
  onChange,
  onAutoAdvance,
  lang,
}: NativeChoiceInputProps) {
  const { theme } = useTypeformNative();

  return (
    <View style={styles.grid}>
      {resolvedOptions.map((opt) => {
        const isSelected = value === opt.value;
        return (
          <TouchableOpacity
            key={String(opt.value)}
            activeOpacity={0.7}
            style={[
              styles.button,
              {
                backgroundColor: isSelected ? `${theme.primary}15` : theme.cardBackground,
                borderColor: isSelected ? theme.primary : theme.border,
              },
            ]}
            onPress={() => {
              onChange(opt.value);
              if (field.autoAdvance !== false) {
                onAutoAdvance();
              }
            }}
          >
            <Text
              style={[
                styles.buttonText,
                {
                  color: isSelected ? theme.primaryLight : theme.text,
                  fontWeight: isSelected ? "700" : "500",
                },
              ]}
            >
              {getLocalizedText(opt.label, lang)}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    width: "100%",
    maxWidth: 340,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginVertical: 16,
    gap: 12,
  },
  button: {
    width: "48%",
    paddingVertical: 18,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    fontSize: 16,
    textAlign: "center",
  },
});
