import React, { ReactNode } from "react";
import { StyleSheet, View, Text, TouchableOpacity } from "react-native";
import { useTypeformNative } from "./context";

export interface NativeServiceCardProps {
  title: string;
  description: string;
  isActive?: boolean;
  icon?: ReactNode;
  onClick?: () => void;
  onLockedClick?: (moduleKey?: string) => void;
  moduleKey?: string;
}

export default function ServiceCard({
  title,
  description,
  isActive = false,
  icon,
  onClick,
  onLockedClick,
  moduleKey,
}: NativeServiceCardProps) {
  const {
    theme,
    translations,
    isModuleLocked,
    isModuleAccessLoading,
    lockedActionLabel,
  } = useTypeformNative();

  const isLocked = Boolean(isModuleLocked && onLockedClick);
  const lockedLabel = lockedActionLabel ?? translations.loginToProceed;

  const handlePress = () => {
    if (isModuleAccessLoading) return;
    if (isLocked) {
      onLockedClick?.(moduleKey);
    } else {
      onClick?.();
    }
  };

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      disabled={isModuleAccessLoading}
      onPress={handlePress}
      style={[
        styles.card,
        {
          backgroundColor: theme.cardBackground,
          borderColor: isActive ? theme.primary : theme.border,
        },
      ]}
    >
      <View
        style={[
          styles.iconBox,
          {
            backgroundColor: `${theme.primary}12`,
            borderColor: `${theme.primary}25`,
          },
        ]}
      >
        {icon ?? (
          <Text style={[styles.defaultIcon, { color: theme.primary }]}>📄</Text>
        )}
      </View>

      <View style={styles.textColumn}>
        <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
        {description ? (
          <Text style={[styles.description, { color: theme.textSecondary }]}>
            {description}
          </Text>
        ) : null}
      </View>

      {isModuleAccessLoading ? (
        <View
          style={[styles.loadingPill, { backgroundColor: `${theme.primary}15` }]}
        />
      ) : !isLocked ? (
        <View style={[styles.arrowCircle, { backgroundColor: theme.primary }]}>
          <Text style={styles.arrowText}>→</Text>
        </View>
      ) : (
        <View
          style={[
            styles.lockedPill,
            {
              borderColor: theme.border,
              backgroundColor: theme.background,
            },
          ]}
        >
          <Text style={[styles.lockedText, { color: theme.text }]}>
            {lockedLabel} →
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    borderRadius: 16,
    borderWidth: 1,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  defaultIcon: {
    fontSize: 18,
  },
  textColumn: {
    flex: 1,
  },
  title: {
    fontSize: 17,
    fontWeight: "600",
    marginBottom: 4,
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
  },
  loadingPill: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  arrowCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  arrowText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  lockedPill: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  lockedText: {
    fontSize: 12,
    fontWeight: "600",
  },
});
