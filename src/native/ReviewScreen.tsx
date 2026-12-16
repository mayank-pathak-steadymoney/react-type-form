import React, { useMemo } from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import type { ModuleConfig, FieldConfig, Locale } from "../core/types";
import { parseIteratedKey } from "../core/visibility";
import { getLocalizedText, formatDisplayValue } from "../core/utils";
import { useTypeformNative } from "./context";

export interface NativeReviewScreenProps {
  moduleConfig: ModuleConfig;
  activeSteps: string[];
  answers: Record<string, any>;
  resolveLabel: (key: string, value: any) => string;
  onEditField: (stepKey: string) => void;
  onSubmit: () => void;
  onClose: () => void;
  lang: Locale;
  error?: string | null;
  isSubmitting?: boolean;
}

interface ReviewItem {
  stepKey: string;
  baseKey: string;
  field: FieldConfig;
  value: any;
  displayValue: string;
  isEditable: boolean;
  iteration: number;
}

interface ReviewGroup {
  type: "flat" | "repeatable";
  title?: string;
  items: ReviewItem[];
}

function formatReviewValue(
  value: any,
  field: FieldConfig | undefined,
  answers: Record<string, any>,
  resolveLabel: (key: string, value: any) => string,
  key: string,
  lang: Locale
): string {
  return formatDisplayValue(
    value,
    field?.display,
    lang,
    answers,
    resolveLabel,
    key,
    field?.type,
    { currencyFractionDigits: 0, rateDecimals: 4, numberFractionDigits: 0 }
  );
}

export default function ReviewScreen({
  moduleConfig,
  activeSteps,
  answers,
  resolveLabel,
  onEditField,
  onSubmit,
  onClose,
  lang,
  error,
  isSubmitting = false,
}: NativeReviewScreenProps) {
  const { theme, translations } = useTypeformNative();

  const groups = useMemo<ReviewGroup[]>(() => {
    const resultGroups: ReviewGroup[] = [];
    let currentGroup: ReviewGroup | null = null;

    activeSteps.forEach((stepKey) => {
      const { baseKey, iteration } = parseIteratedKey(stepKey);
      const field = moduleConfig.fields[baseKey];
      if (!field) return;

      const value = answers[stepKey];
      const displayValue = formatReviewValue(value, field, answers, resolveLabel, stepKey, lang);
      const isEditable = field.type !== "readonly" && !field.calculation;

      let segmentKey: string | null = null;
      let segmentLabel = "";

      if (moduleConfig.repeatableSegments) {
        for (const [key, seg] of Object.entries(moduleConfig.repeatableSegments)) {
          if (
            seg.gateField === baseKey ||
            seg.loopGateField === baseKey ||
            seg.steps.includes(baseKey)
          ) {
            segmentKey = key;
            const receiptConfig = moduleConfig.submission?.successScreen?.repeatableSegmentReceipts?.find(
              (r) => r.segmentKey === key
            );
            segmentLabel = receiptConfig?.iterationLabel
              ? getLocalizedText(receiptConfig.iterationLabel, lang)
              : key.replace(/([A-Z])/g, " $1").trim();
            break;
          }
        }
      }

      const item: ReviewItem = {
        stepKey,
        baseKey,
        field,
        value,
        displayValue,
        isEditable,
        iteration,
      };

      if (segmentKey) {
        const groupTitle = `${segmentLabel} #${iteration + 1}`;
        if (
          currentGroup &&
          currentGroup.type === "repeatable" &&
          currentGroup.title === groupTitle
        ) {
          currentGroup.items.push(item);
        } else {
          currentGroup = {
            type: "repeatable",
            title: groupTitle,
            items: [item],
          };
          resultGroups.push(currentGroup);
        }
      } else {
        if (currentGroup && currentGroup.type === "flat") {
          currentGroup.items.push(item);
        } else {
          currentGroup = {
            type: "flat",
            items: [item],
          };
          resultGroups.push(currentGroup);
        }
      }
    });

    return resultGroups;
  }, [activeSteps, moduleConfig, answers, resolveLabel, lang]);

  const reviewTitle = translations.reviewYourDetails;
  const reviewSubtitle = translations.reviewSubtitle;
  const editLabel = translations.edit;
  const cancelAndExitLabel = translations.cancelAndExit;
  const confirmAndSubmitLabel = translations.confirmAndSubmit;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>
          {reviewTitle}
        </Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          {reviewSubtitle}
        </Text>
      </View>

      <View style={styles.groupsContainer}>
        {groups.map((group, gIdx) => (
          <View key={gIdx} style={styles.groupWrapper}>
            {group.type === "repeatable" && group.title ? (
              <Text style={[styles.groupTitle, { color: theme.primaryLight }]}>
                {group.title}
              </Text>
            ) : null}

            <View style={[styles.groupCard, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
              {group.items.map((item, idx) => (
                <TouchableOpacity
                  key={item.stepKey}
                  style={[
                    styles.itemRow,
                    {
                      borderBottomColor: theme.border,
                      borderBottomWidth: idx < group.items.length - 1 ? StyleSheet.hairlineWidth : 0,
                    },
                  ]}
                  onPress={() => item.isEditable && onEditField(item.stepKey)}
                  disabled={!item.isEditable}
                >
                  <View style={styles.itemInfo}>
                    <Text style={[styles.itemLabel, { color: theme.textMuted }]}>
                      {getLocalizedText(item.field.label, lang)}
                    </Text>
                    <Text style={[styles.itemValue, { color: theme.text }]}>
                      {item.displayValue}
                    </Text>
                  </View>

                  {item.isEditable ? (
                    <Text style={[styles.editButton, { color: theme.primaryLight }]}>
                      {editLabel} ✎
                    </Text>
                  ) : null}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}
      </View>

      {error ? (
        <View
          style={[
            styles.errorBanner,
            { backgroundColor: theme.errorBackground, borderColor: theme.error },
          ]}
        >
          <Text style={[styles.errorText, { color: theme.error }]}>{error}</Text>
        </View>
      ) : null}

      <View style={styles.actions}>
        <TouchableOpacity
          style={[
            styles.submitBtn,
            { backgroundColor: theme.primary, opacity: isSubmitting ? 0.6 : 1 },
          ]}
          disabled={isSubmitting}
          onPress={onSubmit}
        >
          <Text style={styles.submitBtnText}>
            {confirmAndSubmitLabel}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.cancelBtn, { borderColor: theme.border, backgroundColor: theme.cardBackground }]}
          disabled={isSubmitting}
          onPress={onClose}
        >
          <Text style={[styles.cancelBtnText, { color: theme.textSecondary }]}>
            {cancelAndExitLabel}
          </Text>
        </TouchableOpacity>
      </View>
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
    paddingVertical: 24,
    alignItems: "center",
  },
  header: {
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 13,
    marginTop: 4,
    textAlign: "center",
  },
  groupsContainer: {
    width: "100%",
    maxWidth: 420,
  },
  groupWrapper: {
    marginBottom: 16,
  },
  groupTitle: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  groupCard: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  itemInfo: {
    flex: 1,
    marginRight: 12,
  },
  itemLabel: {
    fontSize: 10,
    fontWeight: "700",
    textTransform: "uppercase",
    marginBottom: 2,
  },
  itemValue: {
    fontSize: 14,
    fontWeight: "600",
  },
  editButton: {
    fontSize: 12,
    fontWeight: "600",
  },
  errorBanner: {
    width: "100%",
    maxWidth: 420,
    marginTop: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  errorText: {
    fontSize: 13,
    fontWeight: "600",
  },
  actions: {
    width: "100%",
    maxWidth: 420,
    marginTop: 24,
    gap: 12,
  },
  cancelBtn: {
    width: "100%",
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
  },
  cancelBtnText: {
    fontSize: 14,
    fontWeight: "600",
  },
  submitBtn: {
    width: "100%",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  submitBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
});
