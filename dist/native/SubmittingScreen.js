"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = SubmittingScreen;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_native_1 = require("react-native");
const context_1 = require("./context");
function SubmittingScreen({ title, description, }) {
    const { theme } = (0, context_1.useTypeformNative)();
    return ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.container, children: [(0, jsx_runtime_1.jsx)(react_native_1.ActivityIndicator, { size: "large", color: theme.primary, style: styles.spinner }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.title, { color: theme.text }], children: title }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.description, { color: theme.textSecondary }], children: description })] }));
}
const styles = react_native_1.StyleSheet.create({
    container: {
        paddingHorizontal: 24,
        paddingVertical: 40,
        alignItems: "center",
        justifyContent: "center",
    },
    spinner: {
        marginBottom: 20,
        transform: [{ scale: 1.2 }],
    },
    title: {
        fontSize: 20,
        fontWeight: "700",
        textAlign: "center",
        marginBottom: 8,
    },
    description: {
        fontSize: 13,
        textAlign: "center",
        maxWidth: 280,
        lineHeight: 18,
    },
});
//# sourceMappingURL=SubmittingScreen.js.map