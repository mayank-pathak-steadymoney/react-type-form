"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = TermsModal;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_native_1 = require("react-native");
const react_native_safe_area_context_1 = require("react-native-safe-area-context");
const context_1 = require("./context");
function TermsModal({ visible, termsText, onAgree, onCancel, }) {
    const { theme, translations } = (0, context_1.useTypeformNative)();
    const termsTitle = translations?.typeform?.termsAndConditions || "Terms & Conditions";
    const yourAgreementLabel = translations?.typeform?.yourAgreement || "Your Agreement";
    const loadingTermsLabel = translations?.typeform?.loadingTerms || "Loading terms...";
    const agreeLabel = translations?.typeform?.agree || "I Agree & Continue";
    const cancelLabel = translations?.typeform?.cancel || "Cancel";
    return ((0, jsx_runtime_1.jsx)(react_native_1.Modal, { visible: visible, animationType: "slide", presentationStyle: "fullScreen", onRequestClose: onCancel, children: (0, jsx_runtime_1.jsx)(react_native_safe_area_context_1.SafeAreaProvider, { children: (0, jsx_runtime_1.jsxs)(react_native_safe_area_context_1.SafeAreaView, { style: [styles.safeArea, { backgroundColor: theme.background }], edges: ["top", "bottom", "left", "right"], children: [(0, jsx_runtime_1.jsx)(react_native_1.View, { style: styles.header, children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.headerTitle, { color: theme.text }], children: termsTitle }) }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.body, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.sectionTitle, { color: theme.textMuted }], children: yourAgreementLabel }), (0, jsx_runtime_1.jsx)(react_native_1.ScrollView, { style: [styles.termsBox, { backgroundColor: theme.cardBackground, borderColor: theme.border }], contentContainerStyle: styles.termsContent, children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.termsText, { color: theme.textSecondary }], children: termsText || loadingTermsLabel }) })] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [styles.footer, { borderTopColor: theme.border }], children: [(0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { style: [styles.agreeButton, { backgroundColor: theme.primary }], onPress: onAgree, children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: styles.agreeButtonText, children: agreeLabel }) }), (0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { style: styles.cancelButton, onPress: onCancel, children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.cancelButtonText, { color: theme.textSecondary }], children: cancelLabel }) })] })] }) }) }));
}
const styles = react_native_1.StyleSheet.create({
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
//# sourceMappingURL=TermsModal.js.map