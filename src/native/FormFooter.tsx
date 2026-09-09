import React from "react";
import { StyleSheet, View, Text, TouchableOpacity } from "react-native";
import { useTypeformNative } from "./context";

export interface NativeFormFooterProps {
  isEditingFromReview: boolean;
  currentStepIndex: number;
  progressPercent: number;
  currentFieldType?: string;
  activeStepsLength: number;
  skipReview?: boolean;
  nonDeferredStepsLength?: number;
  onBack: () => void;
  onCancelEdit: () => void;
  onUploadLater?: () => void;
  onNext: () => void;
  onSaveAndReturn: () => void;
}

export default function FormFooter({
  isEditingFromReview,
  currentStepIndex,
  progressPercent,
  currentFieldType,
  activeStepsLength,
  nonDeferredStepsLength,
  skipReview = false,
  onBack,
  onCancelEdit,
  onUploadLater,
  onNext,
  onSaveAndReturn,
}: NativeFormFooterProps) {
  const { theme, translations } = useTypeformNative();

  const cancelLabel = translations?.cancel || "Cancel";
  const backLabel = translations?.back || "Back";
  const editingDetailLabel = translations?.editingDetail || "Editing Detail";
  const questionOfTemplate = translations?.questionOf || "Question {current} of {total}";
  const completeLabel = translations?.complete || "complete";
  const uploadLaterLabel = translations?.uploadLater || "Upload Later";
  const saveAndReturnLabel = translations?.saveAndReturn || "Save & Return";
  const reviewDetailsLabel = translations?.reviewDetails || "Review Details";
  const submitLabel = translations?.submit || "Submit";
  const nextLabel = translations?.next || "Next";

  return (
    <View style={[styles.footer, { borderTopColor: theme.border, backgroundColor: theme.background }]}>
      {/* Back / Cancel */}
      <View style={styles.leftContainer}>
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
            <Text style={[styles.stepTitle, { color: theme.primaryLight }]} numberOfLines={1}>
              {questionOfTemplate
                .replace("{current}", String(currentStepIndex + 1))
                .replace("{total}", String(activeStepsLength))}
            </Text>
            <Text style={[styles.stepSubtitle, { color: theme.textMuted }]} numberOfLines={1}>
              {progressPercent}% {completeLabel}
            </Text>
          </>
        )}
      </View>

      {/* Next / Save */}
      <View style={styles.rightContainer}>
        {currentFieldType === "upload" &&
          nonDeferredStepsLength !== undefined &&
          currentStepIndex < nonDeferredStepsLength &&
          onUploadLater && (
            <TouchableOpacity
              style={[
                styles.uploadLaterButton,
                {
                  borderColor: theme.border,
                  backgroundColor: `${theme.primary}12`,
                },
              ]}
              onPress={onUploadLater}
            >
              <Text
                style={[
                  styles.uploadLaterButtonText,
                  { color: theme.primaryLight },
                ]}
              >
                {uploadLaterLabel}
              </Text>
            </TouchableOpacity>
          )}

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
                ? (skipReview ? submitLabel : reviewDetailsLabel)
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
  leftContainer: {
    minWidth: 70,
    alignItems: "flex-start",
    justifyContent: "center",
  },
  centerContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
  },
  rightContainer: {
    minWidth: 70,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
  },
  uploadLaterButton: {
    height: 40,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  uploadLaterButtonText: {
    fontSize: 12,
    fontWeight: "600",
  },
  stepTitle: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    textAlign: "center",
  },
  stepSubtitle: {
    fontSize: 10,
    marginTop: 2,
    textAlign: "center",
  },
  secondaryButton: {
    height: 40,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryButtonText: {
    fontSize: 12,
    fontWeight: "600",
  },
  primaryButton: {
    height: 40,
    paddingHorizontal: 18,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
});
