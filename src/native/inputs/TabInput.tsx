import React from "react";
import { StyleSheet, View, Text, TouchableOpacity } from "react-native";
import type { FieldConfig, OptionConfig, Locale } from "../../core/types";
import { getLocalizedText } from "../../core/utils";
import { useTypeformNative } from "../context";

export interface NativeTabInputProps {
  field: FieldConfig;
  value: any;
  resolvedOptions: OptionConfig[];
  onChange: (value: any) => void;
  lang: Locale;
}

export default function TabInput({
  value,
  resolvedOptions,
  onChange,
  lang,
}: NativeTabInputProps) {
  const { theme } = useTypeformNative();

  return (
    <View style={styles.grid}>
      {resolvedOptions.map((opt) => {
        const isSelected = value === opt.value;
        const subtitle = getLocalizedText(opt.data?.subtitle, lang);

        return (
          <TouchableOpacity
            key={String(opt.value)}
            activeOpacity={0.7}
            style={[
              styles.tab,
              {
                backgroundColor: isSelected ? `${theme.primary}15` : theme.cardBackground,
                borderColor: isSelected ? theme.primary : theme.border,
              },
            ]}
            onPress={() => onChange(opt.value)}
          >
            <Text
              style={[
                styles.tabText,
                {
                  color: isSelected ? theme.primaryLight : theme.text,
                  fontWeight: isSelected ? "700" : "600",
                },
              ]}
            >
              {getLocalizedText(opt.label, lang)}
            </Text>
            {subtitle ? (
              <Text
                style={[
                  styles.subtitleText,
                  { color: isSelected ? theme.primaryLight : theme.textMuted },
                ]}
              >
                {subtitle}
              </Text>
            ) : null}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    width: "100%",
    maxWidth: 360,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginVertical: 16,
    gap: 12,
  },
  tab: {
    width: "48%",
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  tabText: {
    fontSize: 16,
    textAlign: "center",
  },
  subtitleText: {
    fontSize: 11,
    marginTop: 4,
    textAlign: "center",
  },
});
