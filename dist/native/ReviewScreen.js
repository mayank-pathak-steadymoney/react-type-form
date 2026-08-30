"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = ReviewScreen;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const react_native_1 = require("react-native");
const visibility_1 = require("../core/visibility");
const utils_1 = require("../core/utils");
const context_1 = require("./context");
function formatReviewValue(value, field, answers, resolveLabel, key) {
    if (value === null || value === undefined || value === "") {
        return "—";
    }
    if (field?.type === "address") {
        const lines = typeof value === "string" ? value.split("\n") : [];
        const formatted = lines.filter((line) => line.trim() !== "").join(", ");
        return formatted || "—";
    }
    if (Array.isArray(value)) {
        if (value.length === 0)
            return "—";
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
                return `1 ${answers.currency || "—"} = ${(Number(value) || 0).toFixed(4)} INR`;
            case "number":
                return Number(value).toLocaleString();
            case "text":
                return resolveLabel(key, value);
        }
    }
    return resolveLabel(key, value);
}
function ReviewScreen({ moduleConfig, activeSteps, answers, resolveLabel, onEditField, onSubmit, onClose, lang, }) {
    const { theme, translations } = (0, context_1.useTypeformNative)();
    const groups = (0, react_1.useMemo)(() => {
        const resultGroups = [];
        let currentGroup = null;
        activeSteps.forEach((stepKey) => {
            const { baseKey, iteration } = (0, visibility_1.parseIteratedKey)(stepKey);
            const field = moduleConfig.fields[baseKey];
            if (!field)
                return;
            const value = answers[stepKey];
            const displayValue = formatReviewValue(value, field, answers, resolveLabel, stepKey);
            const isEditable = field.type !== "readonly" && !field.calculation;
            let segmentKey = null;
            let segmentLabel = "";
            if (moduleConfig.repeatableSegments) {
                for (const [key, seg] of Object.entries(moduleConfig.repeatableSegments)) {
                    if (seg.gateField === baseKey ||
                        seg.loopGateField === baseKey ||
                        seg.steps.includes(baseKey)) {
                        segmentKey = key;
                        const receiptConfig = moduleConfig.submission?.successScreen?.repeatableSegmentReceipts?.find((r) => r.segmentKey === key);
                        segmentLabel = receiptConfig?.iterationLabel
                            ? (0, utils_1.getLocalizedText)(receiptConfig.iterationLabel, lang)
                            : key.replace(/([A-Z])/g, " $1").trim();
                        break;
                    }
                }
            }
            const item = {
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
                if (currentGroup &&
                    currentGroup.type === "repeatable" &&
                    currentGroup.title === groupTitle) {
                    currentGroup.items.push(item);
                }
                else {
                    currentGroup = {
                        type: "repeatable",
                        title: groupTitle,
                        items: [item],
                    };
                    resultGroups.push(currentGroup);
                }
            }
            else {
                if (currentGroup && currentGroup.type === "flat") {
                    currentGroup.items.push(item);
                }
                else {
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
    return ((0, jsx_runtime_1.jsxs)(react_native_1.ScrollView, { style: styles.container, contentContainerStyle: styles.content, children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.header, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.title, { color: theme.text }], children: reviewTitle }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.subtitle, { color: theme.textSecondary }], children: reviewSubtitle })] }), (0, jsx_runtime_1.jsx)(react_native_1.View, { style: styles.groupsContainer, children: groups.map((group, gIdx) => ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.groupWrapper, children: [group.type === "repeatable" && group.title ? ((0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.groupTitle, { color: theme.primaryLight }], children: group.title })) : null, (0, jsx_runtime_1.jsx)(react_native_1.View, { style: [styles.groupCard, { backgroundColor: theme.cardBackground, borderColor: theme.border }], children: group.items.map((item, idx) => ((0, jsx_runtime_1.jsxs)(react_native_1.TouchableOpacity, { style: [
                                    styles.itemRow,
                                    {
                                        borderBottomColor: theme.border,
                                        borderBottomWidth: idx < group.items.length - 1 ? react_native_1.StyleSheet.hairlineWidth : 0,
                                    },
                                ], onPress: () => item.isEditable && onEditField(item.stepKey), disabled: !item.isEditable, children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.itemInfo, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.itemLabel, { color: theme.textMuted }], children: (0, utils_1.getLocalizedText)(item.field.label, lang) }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.itemValue, { color: theme.text }], children: item.displayValue })] }), item.isEditable ? ((0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [styles.editButton, { color: theme.primaryLight }], children: [editLabel, " \u270E"] })) : null] }, item.stepKey))) })] }, gIdx))) }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.actions, children: [(0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { style: [styles.cancelBtn, { borderColor: theme.border, backgroundColor: theme.cardBackground }], onPress: onClose, children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.cancelBtnText, { color: theme.textSecondary }], children: cancelAndExitLabel }) }), (0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { style: [styles.submitBtn, { backgroundColor: theme.primary }], onPress: onSubmit, children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: styles.submitBtnText, children: confirmAndSubmitLabel }) })] })] }));
}
const styles = react_native_1.StyleSheet.create({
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
//# sourceMappingURL=ReviewScreen.js.map