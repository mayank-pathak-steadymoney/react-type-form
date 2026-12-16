"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = ReceiptScreen;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_native_1 = require("react-native");
const utils_1 = require("../core/utils");
const visibility_1 = require("../core/visibility");
const context_1 = require("./context");
function ReceiptScreen({ config, moduleConfig, activeSteps, requestedFields, answers, resolveLabel, referenceId, onClose, lang, }) {
    const { theme, translations } = (0, context_1.useTypeformNative)();
    const refIdLabel = translations.refId;
    const receiptSummaryTitle = translations.receiptSummaryTitle;
    const doneAndCloseLabel = translations.doneAndClose;
    const isScopedSubmission = Boolean(requestedFields && requestedFields.length > 0);
    const receiptRows = (0, visibility_1.resolveReceiptFields)({
        configFields: config.receiptFields,
        requestedFields,
        activeSteps,
        moduleConfig,
    });
    return ((0, jsx_runtime_1.jsxs)(react_native_1.ScrollView, { style: styles.container, contentContainerStyle: styles.content, children: [(0, jsx_runtime_1.jsx)(react_native_1.View, { style: [styles.successIcon, { backgroundColor: `${theme.success}20`, borderColor: theme.success }], children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.checkMark, { color: theme.success }], children: "\u2713" }) }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.title, { color: theme.text }], children: (0, utils_1.getLocalizedText)(config.title, lang) }), (0, utils_1.getLocalizedText)(config.subtitle, lang) || referenceId ? ((0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [styles.subtitle, { color: theme.textSecondary }], children: [(0, utils_1.getLocalizedText)(config.subtitle, lang), referenceId ? ((0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: { fontWeight: "700", color: theme.primaryLight }, children: [(0, utils_1.getLocalizedText)(config.subtitle, lang) ? "\n" : "", refIdLabel, ": ", referenceId] })) : null] })) : null, (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [styles.card, { backgroundColor: theme.cardBackground, borderColor: theme.border }], children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.cardHeader, { color: theme.primaryLight, borderBottomColor: theme.border }], children: receiptSummaryTitle }), receiptRows.map((rf) => {
                        const val = answers[rf.key];
                        if (val === null || val === undefined || val === "")
                            return null;
                        return ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [styles.row, { borderBottomColor: theme.border }], children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.rowLabel, { color: theme.textMuted }], children: (0, utils_1.getLocalizedText)(rf.label, lang).replace(/:$/, "").trim() }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.rowValue, { color: theme.text }], children: (0, utils_1.formatDisplayValue)(val, rf.display, lang, answers, resolveLabel, rf.key, rf.fieldType, {
                                        currencyFractionDigits: 2,
                                        rateDecimals: 4,
                                        numberFractionDigits: 2,
                                    }) })] }, rf.key));
                    }), !isScopedSubmission && config.repeatableSegmentReceipts?.map((segReceipt) => {
                        const iterations = answers[`__rs_${segReceipt.segmentKey}`] ?? [];
                        if (iterations.length === 0)
                            return null;
                        return iterations.map((iterData, iterIdx) => ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.segSection, children: [(0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [styles.segTitle, { color: theme.primaryLight }], children: [(0, utils_1.getLocalizedText)(segReceipt.iterationLabel, lang), " #", iterIdx + 1] }), segReceipt.fields.map((rf) => {
                                    const val = iterData[rf.key];
                                    if (val === null || val === undefined || val === "")
                                        return null;
                                    const { baseKey } = (0, visibility_1.parseIteratedKey)(rf.key);
                                    const fieldType = moduleConfig?.fields[baseKey]?.type;
                                    const mergedAnswers = { ...answers, ...iterData };
                                    return ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [styles.row, { borderBottomColor: theme.border }], children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.rowLabel, { color: theme.textMuted }], children: (0, utils_1.getLocalizedText)(rf.label, lang).replace(/:$/, "").trim() }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.rowValue, { color: theme.text }], children: (0, utils_1.formatDisplayValue)(val, rf.display, lang, mergedAnswers, resolveLabel, rf.key, fieldType, {
                                                    currencyFractionDigits: 2,
                                                    rateDecimals: 4,
                                                    numberFractionDigits: 2,
                                                }) })] }, rf.key));
                                })] }, `${segReceipt.segmentKey}-${iterIdx}`)));
                    })] }), (0, utils_1.getLocalizedText)(config.disclaimer, lang) ? ((0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.disclaimer, { color: theme.textMuted }], children: (0, utils_1.getLocalizedText)(config.disclaimer, lang) })) : null, (0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { style: [styles.closeBtn, { backgroundColor: theme.primary }], onPress: onClose, children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: styles.closeBtnText, children: doneAndCloseLabel }) })] }));
}
const styles = react_native_1.StyleSheet.create({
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
        borderBottomWidth: react_native_1.StyleSheet.hairlineWidth,
        marginBottom: 6,
    },
    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingVertical: 10,
        borderBottomWidth: react_native_1.StyleSheet.hairlineWidth,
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
//# sourceMappingURL=ReceiptScreen.js.map