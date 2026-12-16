import React, { ReactNode } from "react";
import { StyleSheet, View, Text, TouchableOpacity } from "react-native";
import { useTypeformNative } from "./context";

export interface NativeFormHeaderProps {
  progressPercent: number;
  onClose: () => void;
  logo?: ReactNode;
  title?: string;
  hideCloseButton?: boolean;
}

export default function FormHeader({
  progressPercent,
  onClose,
  logo,
  title,
  hideCloseButton = false,
}: NativeFormHeaderProps) {
  const { theme, translations } = useTypeformNative();

  return (
    <View style={[styles.header, { borderBottomColor: theme.border, backgroundColor: theme.background }]}>
      {/* 3px Progress bar */}
      <View
        style={[
          styles.progressBar,
          {
            width: `${progressPercent}%`,
            backgroundColor: theme.primary,
          },
        ]}
      />

      <View style={styles.headerContent}>
        {logo ? (
          logo
        ) : (
          <Text
            style={[styles.logoText, { color: theme.text }]}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {title ?? translations.formTitle}
          </Text>
        )}

        {!hideCloseButton ? (
          <TouchableOpacity
            onPress={onClose}
            style={[styles.closeButton, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}
            accessibilityLabel="Close form"
          >
            <Text style={[styles.closeIcon, { color: theme.textSecondary }]}>✕</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    borderBottomWidth: 1,
    position: "relative",
  },
  progressBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    height: 3,
    zIndex: 10,
  },
  headerContent: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
  },
  logoText: {
    fontSize: 18,
    fontWeight: "700",
  },
  closeButton: {
    height: 36,
    width: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  closeIcon: {
    fontSize: 14,
    fontWeight: "600",
  },
});
