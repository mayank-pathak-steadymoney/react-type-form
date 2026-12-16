import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTypeformNative } from "./context";

export interface NativeTermsModalProps {
  visible: boolean;
  termsText?: string | null;
  termsError?: string | null;
  isSubmitting?: boolean;
  onAgree: () => void;
  onCancel: () => void;
}

export default function TermsModal({
  visible,
  termsText,
  termsError,
  isSubmitting = false,
  onAgree,
  onCancel,
}: NativeTermsModalProps) {
  const { theme, translations } = useTypeformNative();

  if (!visible) return null;

  const termsTitle = translations.termsAndConditions;
  const yourAgreementLabel = translations.yourAgreement;
  const agreeLabel = translations.agree;
  const cancelLabel = translations.cancel;
  const hasTerms = Boolean(termsText && termsText.trim());
  if (termsText === undefined && !(termsError && termsError.trim())) {
    throw new Error("TermsModal requires either termsText or termsError when skipTerms is false.");
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onCancel}
    >
      <SafeAreaView
        style={[styles.safeArea, { backgroundColor: theme.background }]}
        edges={["top", "bottom", "left", "right"]}
      >
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: theme.text }]}>
            {termsTitle}
          </Text>
        </View>

        <View style={styles.body}>
          <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>
            {yourAgreementLabel}
          </Text>
          <ScrollView
            style={[styles.termsBox, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}
            contentContainerStyle={styles.termsContent}
          >
            <Text style={[styles.termsText, { color: hasTerms ? theme.textSecondary : theme.error }]}>
              {hasTerms ? termsText : termsError}
            </Text>
          </ScrollView>
        </View>

        <View style={[styles.footer, { borderTopColor: theme.border }]}>
          <TouchableOpacity
            style={[
              styles.agreeButton,
              { backgroundColor: theme.primary, opacity: hasTerms && !isSubmitting ? 1 : 0.4 },
            ]}
            disabled={!hasTerms || isSubmitting}
            onPress={() => {
              if (!hasTerms || isSubmitting) return;
              onAgree();
            }}
          >
            <Text style={styles.agreeButtonText}>{agreeLabel}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelButton}
            disabled={isSubmitting}
            onPress={onCancel}
          >
            <Text style={[styles.cancelButtonText, { color: theme.textSecondary }]}>
              {cancelLabel}
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
  },
  body: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  termsBox: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
  },
  termsContent: {
    padding: 16,
  },
  termsText: {
    fontSize: 13,
    lineHeight: 20,
  },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    gap: 12,
  },
  agreeButton: {
    width: "100%",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  agreeButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  cancelButton: {
    width: "100%",
    alignItems: "center",
    paddingVertical: 6,
  },
  cancelButtonText: {
    fontSize: 13,
    fontWeight: "600",
    textDecorationLine: "underline",
  },
});
