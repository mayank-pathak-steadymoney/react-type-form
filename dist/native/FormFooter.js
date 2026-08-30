"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = FormFooter;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_native_1 = require("react-native");
const context_1 = require("./context");
function FormFooter({ isEditingFromReview, currentStepIndex, progressPercent, activeStepsLength, onBack, onCancelEdit, onNext, onSaveAndReturn, }) {
    const { theme, translations } = (0, context_1.useTypeformNative)();
    const cancelLabel = translations?.typeform?.cancel || "Cancel";
    const backLabel = translations?.typeform?.back || "Back";
    const editingDetailLabel = translations?.typeform?.editingDetail || "Editing Detail";
    const questionOfTemplate = translations?.typeform?.questionOf || "Question {current} of {total}";
    const completeLabel = translations?.typeform?.complete || "complete";
    const saveAndReturnLabel = translations?.typeform?.saveAndReturn || "Save & Return";
    const reviewDetailsLabel = translations?.typeform?.reviewDetails || "Review Details";
    const nextLabel = translations?.typeform?.next || "Next";
    return ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [styles.footer, { borderTopColor: theme.border, backgroundColor: theme.background }], children: [(0, jsx_runtime_1.jsx)(react_native_1.View, { style: styles.sideContainer, children: isEditingFromReview ? ((0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { style: [styles.secondaryButton, { backgroundColor: theme.cardBackground, borderColor: theme.border }], onPress: onCancelEdit, children: (0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [styles.secondaryButtonText, { color: theme.textSecondary }], children: ["\u2190 ", cancelLabel] }) })) : currentStepIndex > 0 ? ((0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { style: [styles.secondaryButton, { backgroundColor: theme.cardBackground, borderColor: theme.border }], onPress: onBack, children: (0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [styles.secondaryButtonText, { color: theme.textSecondary }], children: ["\u2190 ", backLabel] }) })) : null }), (0, jsx_runtime_1.jsx)(react_native_1.View, { style: styles.centerContainer, children: isEditingFromReview ? ((0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.stepTitle, { color: theme.primaryLight }], children: editingDetailLabel })) : ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.stepTitle, { color: theme.primaryLight }], children: questionOfTemplate
                                .replace("{current}", String(currentStepIndex + 1))
                                .replace("{total}", String(activeStepsLength)) }), (0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [styles.stepSubtitle, { color: theme.textMuted }], children: [progressPercent, "% ", completeLabel] })] })) }), (0, jsx_runtime_1.jsx)(react_native_1.View, { style: [styles.sideContainer, { alignItems: "flex-end" }], children: isEditingFromReview ? ((0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { style: [styles.primaryButton, { backgroundColor: theme.primary }], onPress: onSaveAndReturn, children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: styles.primaryButtonText, children: saveAndReturnLabel }) })) : ((0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { style: [styles.primaryButton, { backgroundColor: theme.primary }], onPress: onNext, children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: styles.primaryButtonText, children: currentStepIndex === activeStepsLength - 1
                            ? reviewDetailsLabel
                            : `${nextLabel} →` }) })) })] }));
}
const styles = react_native_1.StyleSheet.create({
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
//# sourceMappingURL=FormFooter.js.map