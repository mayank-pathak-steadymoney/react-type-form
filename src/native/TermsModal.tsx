import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Modal,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { useTypeformNative } from "./context";

export interface NativeTermsModalProps {
  visible: boolean;
  termsText?: string | null;
  onAgree: () => void;
  onCancel: () => void;
}

export default function TermsModal({
  visible,
  termsText,
  onAgree,
  onCancel,
}: NativeTermsModalProps) {
  const { theme, translations } = useTypeformNative();

  const termsTitle = translations?.typeform?.termsAndConditions || "Terms & Conditions";
  const yourAgreementLabel = translations?.typeform?.yourAgreement || "Your Agreement";
  const loadingTermsLabel = translations?.typeform?.loadingTerms || "Loading terms...";
  const agreeLabel = translations?.typeform?.agree || "I Agree & Continue";
  const cancelLabel = translations?.typeform?.cancel || "Cancel";

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onCancel}
    >
      <SafeAreaProvider>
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
              <Text style={[styles.termsText, { color: theme.textSecondary }]}>
                {termsText || loadingTermsLabel}
              </Text>
            </ScrollView>
          </View>

          <View style={[styles.footer, { borderTopColor: theme.border }]}>
            <TouchableOpacity
              style={[styles.agreeButton, { backgroundColor: theme.primary }]}
              onPress={onAgree}
            >
              <Text style={styles.agreeButtonText}>{agreeLabel}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={onCancel}
            >
              <Text style={[styles.cancelButtonText, { color: theme.textSecondary }]}>
                {cancelLabel}
              </Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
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
