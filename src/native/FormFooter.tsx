import React from "react";
import { StyleSheet, View, Text, TouchableOpacity } from "react-native";
import { useTypeformNative } from "./context";

export interface NativeFormFooterProps {
  isEditingFromReview: boolean;
  currentStepIndex: number;
  progressPercent: number;
  currentFieldType?: string;
  activeStepsLength: number;
  onBack: () => void;
  onCancelEdit: () => void;
  onNext: () => void;
  onSaveAndReturn: () => void;
}

export default function FormFooter({
  isEditingFromReview,
  currentStepIndex,
  progressPercent,
  activeStepsLength,
  onBack,
  onCancelEdit,
  onNext,
  onSaveAndReturn,
}: NativeFormFooterProps) {
  const { theme, translations } = useTypeformNative();

  const cancelLabel = translations?.typeform?.cancel || "Cancel";
  const backLabel = translations?.typeform?.back || "Back";
  const editingDetailLabel = translations?.typeform?.editingDetail || "Editing Detail";
  const questionOfTemplate = translations?.typeform?.questionOf || "Question {current} of {total}";
  const completeLabel = translations?.typeform?.complete || "complete";
  const saveAndReturnLabel = translations?.typeform?.saveAndReturn || "Save & Return";
  const reviewDetailsLabel = translations?.typeform?.reviewDetails || "Review Details";
  const nextLabel = translations?.typeform?.next || "Next";

  return (
    <View style={[styles.footer, { borderTopColor: theme.border, backgroundColor: theme.background }]}>
      {/* Back / Cancel */}
      <View style={styles.sideContainer}>
        {isEditingFromReview ? (
          <TouchableOpacity
            style={[styles.secondaryButton, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}
            onPress={onCancelEdit}
          >
            <Text style={[styles.secondaryButtonText, { color: theme.textSecondary }]}>
              ← {cancelLabel}
            </Text>
          </TouchableOpacity>
        ) : currentStepIndex > 0 ? (
          <TouchableOpacity
            style={[styles.secondaryButton, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}
            onPress={onBack}
          >
            <Text style={[styles.secondaryButtonText, { color: theme.textSecondary }]}>
              ← {backLabel}
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Counter */}
      <View style={styles.centerContainer}>
        {isEditingFromReview ? (
          <Text style={[styles.stepTitle, { color: theme.primaryLight }]}>
            {editingDetailLabel}
          </Text>
        ) : (
          <>
            <Text style={[styles.stepTitle, { color: theme.primaryLight }]}>
              {questionOfTemplate
                .replace("{current}", String(currentStepIndex + 1))
                .replace("{total}", String(activeStepsLength))}
            </Text>
            <Text style={[styles.stepSubtitle, { color: theme.textMuted }]}>
              {progressPercent}% {completeLabel}
            </Text>
          </>
        )}
      </View>

      {/* Next / Save */}
      <View style={[styles.sideContainer, { alignItems: "flex-end" }]}>
        {isEditingFromReview ? (
          <TouchableOpacity
            style={[styles.primaryButton, { backgroundColor: theme.primary }]}
            onPress={onSaveAndReturn}
          >
            <Text style={styles.primaryButtonText}>{saveAndReturnLabel}</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.primaryButton, { backgroundColor: theme.primary }]}
            onPress={onNext}
          >
            <Text style={styles.primaryButtonText}>
              {currentStepIndex === activeStepsLength - 1
                ? reviewDetailsLabel
                : `${nextLabel} →`}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    borderTopWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  sideContainer: {
    flex: 1,
    justifyContent: "center",
  },
  centerContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  stepTitle: {
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  stepSubtitle: {
    fontSize: 10,
    marginTop: 2,
  },
  secondaryButton: {
    height: 42,
    paddingHorizontal: 16,
    borderRadius: 21,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryButtonText: {
    fontSize: 13,
    fontWeight: "600",
  },
  primaryButton: {
    height: 42,
    paddingHorizontal: 20,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
});
