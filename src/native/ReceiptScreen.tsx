import React from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import type { SuccessScreenConfig, DisplayConfig, Locale } from "../core/types";
import { getLocalizedText } from "../core/utils";
import { useTypeformNative } from "./context";

export interface NativeReceiptScreenProps {
  config: SuccessScreenConfig;
  answers: Record<string, any>;
  resolveLabel: (key: string, value: any) => string;
  referenceId: string;
  onClose: () => void;
  lang: Locale;
}

function formatReceiptValue(
  value: any,
  display: DisplayConfig | undefined,
  answers: Record<string, any>,
  resolveLabel: (key: string, value: any) => string,
  key: string
): string {
  if (value === null || value === undefined) return "—";

  if (Array.isArray(value)) {
    if (value.length === 0) return "—";
    return value
      .map((f) => (typeof f === "object" && f !== null && "name" in f ? f.name : String(f)))
      .join(", ");
  }

  if (typeof value === "object" && value !== null && "name" in value) {
    return value.name;
  }

  if (display) {
    switch (display.format) {
      case "currency":
        return new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: display.currencyCode || "INR",
          minimumFractionDigits: 0,
        }).format(Number(value) || 0);
      case "rate":
        return `1 ${answers.currency || "—"} = ${(
          Number(value) || 0
        ).toFixed(4)} INR`;
      case "number":
        return Number(value).toLocaleString();
      case "text":
        return resolveLabel(key, value);
    }
  }

  return resolveLabel(key, value);
}

export default function ReceiptScreen({
  config,
  answers,
  resolveLabel,
  referenceId,
  onClose,
  lang,
}: NativeReceiptScreenProps) {
  const { theme, translations } = useTypeformNative();

  const refIdLabel = translations?.typeform?.refId || "Reference ID";
  const receiptSummaryTitle = translations?.typeform?.receiptSummaryTitle || "Application Summary";
  const doneAndCloseLabel = translations?.typeform?.doneAndClose || "Done & Close";

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Checkmark circle */}
      <View style={[styles.successIcon, { backgroundColor: `${theme.success}20`, borderColor: theme.success }]}>
        <Text style={[styles.checkMark, { color: theme.success }]}>✓</Text>
      </View>

      <Text style={[styles.title, { color: theme.text }]}>
        {getLocalizedText(config.title, lang)}
      </Text>

      {getLocalizedText(config.subtitle, lang) ? (
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          {getLocalizedText(config.subtitle, lang)}
          {referenceId ? (
            <Text style={{ fontWeight: "700", color: theme.primaryLight }}>
              {"\n"}{refIdLabel}: {referenceId}
            </Text>
          ) : null}
        </Text>
      ) : null}

      {/* Summary Card */}
      <View style={[styles.card, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
        <Text style={[styles.cardHeader, { color: theme.primaryLight, borderBottomColor: theme.border }]}>
          {receiptSummaryTitle}
        </Text>

        {config.receiptFields.map((rf) => {
          const val = answers[rf.key];
          if (val === null || val === undefined || val === "") return null;

          return (
            <View key={rf.key} style={[styles.row, { borderBottomColor: theme.border }]}>
              <Text style={[styles.rowLabel, { color: theme.textMuted }]}>
                {getLocalizedText(rf.label, lang)}
              </Text>
              <Text style={[styles.rowValue, { color: theme.text }]}>
                {formatReceiptValue(val, rf.display, answers, resolveLabel, rf.key)}
              </Text>
            </View>
          );
        })}

        {config.repeatableSegmentReceipts?.map((segReceipt) => {
          const iterations: Record<string, any>[] =
            answers[`__rs_${segReceipt.segmentKey}`] ?? [];
          if (iterations.length === 0) return null;

          return iterations.map((iterData, iterIdx) => (
            <View key={`${segReceipt.segmentKey}-${iterIdx}`} style={styles.segSection}>
              <Text style={[styles.segTitle, { color: theme.primaryLight }]}>
                {getLocalizedText(segReceipt.iterationLabel, lang)} #{iterIdx + 1}
              </Text>
              {segReceipt.fields.map((rf) => {
                const val = iterData[rf.key];
                if (val === null || val === undefined || val === "") return null;

                return (
                  <View key={rf.key} style={[styles.row, { borderBottomColor: theme.border }]}>
                    <Text style={[styles.rowLabel, { color: theme.textMuted }]}>
                      {getLocalizedText(rf.label, lang)}
                    </Text>
                    <Text style={[styles.rowValue, { color: theme.text }]}>
                      {formatReceiptValue(val, rf.display, iterData, resolveLabel, rf.key)}
                    </Text>
                  </View>
                );
              })}
            </View>
          ));
        })}
      </View>

      {getLocalizedText(config.disclaimer, lang) ? (
        <Text style={[styles.disclaimer, { color: theme.textMuted }]}>
          {getLocalizedText(config.disclaimer, lang)}
        </Text>
      ) : null}

      <TouchableOpacity
        style={[styles.closeBtn, { backgroundColor: theme.primary }]}
        onPress={onClose}
      >
        <Text style={styles.closeBtnText}>{doneAndCloseLabel}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
  },
  content: {
    paddingHorizontal: 20,
    paddingVertical: 28,
    alignItems: "center",
  },
  successIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  checkMark: {
    fontSize: 32,
    fontWeight: "700",
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 13,
    textAlign: "center",
    marginTop: 6,
    lineHeight: 18,
  },
  card: {
    width: "100%",
    maxWidth: 420,
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginVertical: 20,
  },
  cardHeader: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    textAlign: "center",
    paddingBottom: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    marginBottom: 6,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowLabel: {
    fontSize: 13,
  },
  rowValue: {
    fontSize: 13,
    fontWeight: "600",
  },
  segSection: {
    marginTop: 10,
  },
  segTitle: {
    fontSize: 10,
    fontWeight: "700",
    textTransform: "uppercase",
    marginBottom: 4,
  },
  disclaimer: {
    fontSize: 11,
    textAlign: "center",
    lineHeight: 16,
    marginBottom: 20,
    maxWidth: 360,
  },
  closeBtn: {
    width: "100%",
    maxWidth: 420,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  closeBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
});
