"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = FormFooter;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_native_1 = require("react-native");
const context_1 = require("./context");
function FormFooter({ isEditingFromReview, currentStepIndex, progressPercent, currentFieldType, activeStepsLength, nonDeferredStepsLength, skipReview = false, onBack, onCancelEdit, onUploadLater, onNext, onSaveAndReturn, }) {
    const { theme, translations } = (0, context_1.useTypeformNative)();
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
    return ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [styles.footer, { borderTopColor: theme.border, backgroundColor: theme.background }], children: [(0, jsx_runtime_1.jsx)(react_native_1.View, { style: styles.leftContainer, children: isEditingFromReview ? ((0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { style: [styles.secondaryButton, { backgroundColor: theme.cardBackground, borderColor: theme.border }], onPress: onCancelEdit, children: (0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [styles.secondaryButtonText, { color: theme.textSecondary }], children: ["\u2190 ", cancelLabel] }) })) : currentStepIndex > 0 ? ((0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { style: [styles.secondaryButton, { backgroundColor: theme.cardBackground, borderColor: theme.border }], onPress: onBack, children: (0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [styles.secondaryButtonText, { color: theme.textSecondary }], children: ["\u2190 ", backLabel] }) })) : null }), (0, jsx_runtime_1.jsx)(react_native_1.View, { style: styles.centerContainer, children: isEditingFromReview ? ((0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.stepTitle, { color: theme.primaryLight }], children: editingDetailLabel })) : ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.stepTitle, { color: theme.primaryLight }], numberOfLines: 1, children: questionOfTemplate
                                .replace("{current}", String(currentStepIndex + 1))
                                .replace("{total}", String(activeStepsLength)) }), (0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [styles.stepSubtitle, { color: theme.textMuted }], numberOfLines: 1, children: [progressPercent, "% ", completeLabel] })] })) }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.rightContainer, children: [currentFieldType === "upload" &&
                        nonDeferredStepsLength !== undefined &&
                        currentStepIndex < nonDeferredStepsLength &&
                        onUploadLater && ((0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { style: [
                            styles.uploadLaterButton,
                            {
                                borderColor: theme.border,
                                backgroundColor: `${theme.primary}12`,
                            },
                        ], onPress: onUploadLater, children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                styles.uploadLaterButtonText,
                                { color: theme.primaryLight },
                            ], children: uploadLaterLabel }) })), isEditingFromReview ? ((0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { style: [styles.primaryButton, { backgroundColor: theme.primary }], onPress: onSaveAndReturn, children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: styles.primaryButtonText, children: saveAndReturnLabel }) })) : ((0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { style: [styles.primaryButton, { backgroundColor: theme.primary }], onPress: onNext, children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: styles.primaryButtonText, children: currentStepIndex === activeStepsLength - 1
                                ? (skipReview ? submitLabel : reviewDetailsLabel)
                                : `${nextLabel} →` }) }))] })] }));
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
//# sourceMappingURL=FormFooter.js.map