import React from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import type { SuccessScreenConfig, ModuleConfig, Locale } from "../core/types";
import { getLocalizedText, formatDisplayValue } from "../core/utils";
import { resolveReceiptFields, parseIteratedKey } from "../core/visibility";
import { useTypeformNative } from "./context";

export interface NativeReceiptScreenProps {
  config: SuccessScreenConfig;
  moduleConfig?: ModuleConfig | null;
  activeSteps?: string[];
  requestedFields?: string[];
  answers: Record<string, any>;
  resolveLabel: (key: string, value: any) => string;
  referenceId: string;
  onClose: () => void;
  lang: Locale;
}

export default function ReceiptScreen({
  config,
  moduleConfig,
  activeSteps,
  requestedFields,
  answers,
  resolveLabel,
  referenceId,
  onClose,
  lang,
}: NativeReceiptScreenProps) {
  const { theme, translations } = useTypeformNative();

  const refIdLabel = translations.refId;
  const receiptSummaryTitle = translations.receiptSummaryTitle;
  const doneAndCloseLabel = translations.doneAndClose;
  const isScopedSubmission = Boolean(requestedFields && requestedFields.length > 0);
  const receiptRows = resolveReceiptFields({
    configFields: config.receiptFields,
    requestedFields,
    activeSteps,
    moduleConfig,
  });

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Checkmark circle */}
      <View style={[styles.successIcon, { backgroundColor: `${theme.success}20`, borderColor: theme.success }]}>
        <Text style={[styles.checkMark, { color: theme.success }]}>✓</Text>
      </View>

      <Text style={[styles.title, { color: theme.text }]}>
        {getLocalizedText(config.title, lang)}
      </Text>

      {getLocalizedText(config.subtitle, lang) || referenceId ? (
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          {getLocalizedText(config.subtitle, lang)}
          {referenceId ? (
            <Text style={{ fontWeight: "700", color: theme.primaryLight }}>
              {getLocalizedText(config.subtitle, lang) ? "\n" : ""}
              {refIdLabel}: {referenceId}
            </Text>
          ) : null}
        </Text>
      ) : null}

      {/* Summary Card */}
      <View style={[styles.card, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
        <Text style={[styles.cardHeader, { color: theme.primaryLight, borderBottomColor: theme.border }]}>
          {receiptSummaryTitle}
        </Text>

        {receiptRows.map((rf) => {
          const val = answers[rf.key];
          if (val === null || val === undefined || val === "") return null;

          return (
            <View key={rf.key} style={[styles.row, { borderBottomColor: theme.border }]}>
              <Text style={[styles.rowLabel, { color: theme.textMuted }]}>
                {getLocalizedText(rf.label, lang).replace(/:$/, "").trim()}
              </Text>
              <Text style={[styles.rowValue, { color: theme.text }]}>
                {formatDisplayValue(val, rf.display, lang, answers, resolveLabel, rf.key, rf.fieldType, {
                  currencyFractionDigits: 2,
                  rateDecimals: 4,
                  numberFractionDigits: 2,
                })}
              </Text>
            </View>
          );
        })}

        {!isScopedSubmission && config.repeatableSegmentReceipts?.map((segReceipt) => {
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
                const { baseKey } = parseIteratedKey(rf.key);
                const fieldType = moduleConfig?.fields[baseKey]?.type;
                const mergedAnswers = { ...answers, ...iterData };

                return (
                  <View key={rf.key} style={[styles.row, { borderBottomColor: theme.border }]}>
                    <Text style={[styles.rowLabel, { color: theme.textMuted }]}>
                      {getLocalizedText(rf.label, lang).replace(/:$/, "").trim()}
                    </Text>
                    <Text style={[styles.rowValue, { color: theme.text }]}>
                      {formatDisplayValue(val, rf.display, lang, mergedAnswers, resolveLabel, rf.key, fieldType, {
                        currencyFractionDigits: 2,
                        rateDecimals: 4,
                        numberFractionDigits: 2,
                      })}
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
