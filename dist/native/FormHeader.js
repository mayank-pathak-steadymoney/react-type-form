"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = FormHeader;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_native_1 = require("react-native");
const context_1 = require("./context");
function FormHeader({ progressPercent, onClose, logo, title, hideCloseButton = false, }) {
    const { theme, translations } = (0, context_1.useTypeformNative)();
    return ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [styles.header, { borderBottomColor: theme.border, backgroundColor: theme.background }], children: [(0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                    styles.progressBar,
                    {
                        width: `${progressPercent}%`,
                        backgroundColor: theme.primary,
                    },
                ] }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.headerContent, children: [logo ? (logo) : ((0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.logoText, { color: theme.text }], numberOfLines: 1, ellipsizeMode: "tail", children: title ?? translations.formTitle })), !hideCloseButton ? ((0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { onPress: onClose, style: [styles.closeButton, { backgroundColor: theme.cardBackground, borderColor: theme.border }], accessibilityLabel: "Close form", children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.closeIcon, { color: theme.textSecondary }], children: "\u2715" }) })) : null] })] }));
}
const styles = react_native_1.StyleSheet.create({
    header: {
        borderBottomWidth: 1,
        position: "relative",
    },
    progressBar: {
        position: "absolute",
        bottom: 0,
        left: 0,
        height: 3,
        zIndex: 10,
    },
    headerContent: {
        height: 56,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
    },
    logoText: {
        fontSize: 18,
        fontWeight: "700",
    },
    closeButton: {
        height: 36,
        width: 36,
        borderRadius: 18,
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center",
    },
    closeIcon: {
        fontSize: 14,
        fontWeight: "600",
    },
});
//# sourceMappingURL=FormHeader.js.map