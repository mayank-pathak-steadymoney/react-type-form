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
import { getLocalizedText } from "../core/utils";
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
  key: string
): string {
  if (value === null || value === undefined || value === "") {
    return "—";
  }

  if (field?.type === "address") {
    const lines = typeof value === "string" ? value.split("\n") : [];
    const formatted = lines.filter((line) => line.trim() !== "").join(", ");
    return formatted || "—";
  }

  if (Array.isArray(value)) {
    if (value.length === 0) return "—";
    return value
      .map((f) => (typeof f === "object" && f !== null && "name" in f ? f.name : String(f)))
      .join(", ");
  }

  if (field?.display) {
    switch (field.display.format) {
      case "currency":
        return new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: field.display.currencyCode || "INR",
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

export default function ReviewScreen({
  moduleConfig,
  activeSteps,
  answers,
  resolveLabel,
  onEditField,
  onSubmit,
  onClose,
  lang,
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
      const displayValue = formatReviewValue(value, field, answers, resolveLabel, stepKey);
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

  const reviewTitle = translations?.typeform?.reviewYourDetails || "Review Your Details";
  const reviewSubtitle = translations?.typeform?.reviewSubtitle || "Please verify your information before submitting";
  const editLabel = translations?.typeform?.edit || "Edit";
  const cancelAndExitLabel = translations?.typeform?.cancelAndExit || "Cancel & Exit";
  const confirmAndSubmitLabel = translations?.typeform?.confirmAndSubmit || "Confirm & Submit Details";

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

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.cancelBtn, { borderColor: theme.border, backgroundColor: theme.cardBackground }]}
          onPress={onClose}
        >
          <Text style={[styles.cancelBtnText, { color: theme.textSecondary }]}>
            {cancelAndExitLabel}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.submitBtn, { backgroundColor: theme.primary }]}
          onPress={onSubmit}
        >
          <Text style={styles.submitBtnText}>
            {confirmAndSubmitLabel}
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
