"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = NumericInput;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_native_1 = require("react-native");
const utils_1 = require("../../core/utils");
const context_1 = require("../context");
function NumericInput({ field, value, answers, onChange, onSubmitEditing, returnKeyType = "next", autoFocus = true, lang, }) {
    const { theme, translations } = (0, context_1.useTypeformNative)();
    const prefixRaw = field.display?.prefixField
        ? answers?.[field.display.prefixField]
        : field.display?.prefix
            ? (0, utils_1.getLocalizedText)(field.display.prefix, lang)
            : field.display?.currencyCode;
    const prefixText = prefixRaw !== undefined && prefixRaw !== null && String(prefixRaw).trim() !== ""
        ? String(prefixRaw)
        : "";
    return ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
            styles.container,
            {
                borderBottomColor: theme.border,
            },
        ], children: [prefixText ? ((0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.currencyPrefix, { color: theme.primaryLight }], children: prefixText })) : null, (0, jsx_runtime_1.jsx)(react_native_1.TextInput, { style: [styles.input, { color: theme.text }], placeholder: (0, utils_1.getLocalizedText)(field.placeholder, lang) || translations.numericPlaceholder, placeholderTextColor: theme.textMuted, value: value !== undefined && value !== null ? String(value) : "", onChangeText: onChange, onSubmitEditing: onSubmitEditing, returnKeyType: returnKeyType, autoFocus: autoFocus, keyboardType: "numeric", textAlign: "center" })] }));
}
const styles = react_native_1.StyleSheet.create({
    container: {
        width: "100%",
        maxWidth: 280,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        borderBottomWidth: 2,
        marginVertical: 16,
    },
    currencyPrefix: {
        fontSize: 24,
        fontWeight: "700",
        marginRight: 6,
    },
    input: {
        flex: 1,
        fontSize: 28,
        fontWeight: "600",
        paddingVertical: 10,
        textAlign: "center",
    },
});
//# sourceMappingURL=NumericInput.js.map