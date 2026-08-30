import React from "react";
import { StyleSheet, View, Text, ActivityIndicator } from "react-native";
import { useTypeformNative } from "./context";

export interface NativeSubmittingScreenProps {
  title: string;
  description: string;
}

export default function SubmittingScreen({
  title,
  description,
}: NativeSubmittingScreenProps) {
  const { theme } = useTypeformNative();

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={theme.primary} style={styles.spinner} />
      <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
      <Text style={[styles.description, { color: theme.textSecondary }]}>
        {description}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
    paddingVertical: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  spinner: {
    marginBottom: 20,
    transform: [{ scale: 1.2 }],
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 8,
  },
  description: {
    fontSize: 13,
    textAlign: "center",
    maxWidth: 280,
    lineHeight: 18,
  },
});
