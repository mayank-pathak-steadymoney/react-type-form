"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = ServiceCard;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_native_1 = require("react-native");
const context_1 = require("./context");
function ServiceCard({ title, description, isActive = false, icon, onClick, onLockedClick, moduleKey, }) {
    const { theme, translations, isModuleLocked, isModuleAccessLoading, lockedActionLabel, } = (0, context_1.useTypeformNative)();
    const isLocked = Boolean(isModuleLocked && onLockedClick);
    const lockedLabel = lockedActionLabel ?? translations.loginToProceed;
    const handlePress = () => {
        if (isModuleAccessLoading)
            return;
        if (isLocked) {
            onLockedClick?.(moduleKey);
        }
        else {
            onClick?.();
        }
    };
    return ((0, jsx_runtime_1.jsxs)(react_native_1.TouchableOpacity, { activeOpacity: 0.85, disabled: isModuleAccessLoading, onPress: handlePress, style: [
            styles.card,
            {
                backgroundColor: theme.cardBackground,
                borderColor: isActive ? theme.primary : theme.border,
            },
        ], children: [(0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                    styles.iconBox,
                    {
                        backgroundColor: `${theme.primary}12`,
                        borderColor: `${theme.primary}25`,
                    },
                ], children: icon ?? ((0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.defaultIcon, { color: theme.primary }], children: "\uD83D\uDCC4" })) }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.textColumn, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.title, { color: theme.text }], children: title }), description ? ((0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.description, { color: theme.textSecondary }], children: description })) : null] }), isModuleAccessLoading ? ((0, jsx_runtime_1.jsx)(react_native_1.View, { style: [styles.loadingPill, { backgroundColor: `${theme.primary}15` }] })) : !isLocked ? ((0, jsx_runtime_1.jsx)(react_native_1.View, { style: [styles.arrowCircle, { backgroundColor: theme.primary }], children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: styles.arrowText, children: "\u2192" }) })) : ((0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                    styles.lockedPill,
                    {
                        borderColor: theme.border,
                        backgroundColor: theme.background,
                    },
                ], children: (0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [styles.lockedText, { color: theme.text }], children: [lockedLabel, " \u2192"] }) }))] }));
}
const styles = react_native_1.StyleSheet.create({
    card: {
        width: "100%",
        borderRadius: 16,
        borderWidth: 1,
        padding: 18,
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
    },
    iconBox: {
        width: 44,
        height: 44,
        borderRadius: 12,
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center",
    },
    defaultIcon: {
        fontSize: 18,
    },
    textColumn: {
        flex: 1,
    },
    title: {
        fontSize: 17,
        fontWeight: "600",
        marginBottom: 4,
    },
    description: {
        fontSize: 13,
        lineHeight: 18,
    },
    loadingPill: {
        width: 36,
        height: 36,
        borderRadius: 18,
    },
    arrowCircle: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: "center",
        justifyContent: "center",
    },
    arrowText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "700",
    },
    lockedPill: {
        borderRadius: 999,
        borderWidth: 1,
        paddingHorizontal: 12,
        paddingVertical: 7,
    },
    lockedText: {
        fontSize: 12,
        fontWeight: "600",
    },
});
//# sourceMappingURL=ServiceCard.js.map