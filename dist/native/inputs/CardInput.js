"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = CardInput;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_native_1 = require("react-native");
const utils_1 = require("../../core/utils");
const context_1 = require("../context");
function formatCardDigits(raw) {
    const digits = raw.replace(/\D/g, "").slice(0, 19);
    const parts = [];
    for (let i = 0; i < digits.length; i += 4) {
        parts.push(digits.substring(i, i + 4));
    }
    return parts.join(" ");
}
function CardInput({ field, value, onChange, onSubmitEditing, returnKeyType = "next", autoFocus = true, lang, }) {
    const { theme, translations } = (0, context_1.useTypeformNative)();
    const enterCardNumberLabel = translations.enterCardNumber;
    const digits = (value ? String(value) : "").replace(/\s/g, "");
    const cardNetwork = (0, utils_1.detectCardNetwork)(digits);
    return ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.container, children: [(0, jsx_runtime_1.jsx)(react_native_1.TextInput, { style: [
                    styles.input,
                    {
                        color: theme.text,
                        borderBottomColor: theme.border,
                    },
                ], placeholder: (0, utils_1.getLocalizedText)(field.placeholder, lang) || enterCardNumberLabel, placeholderTextColor: theme.textMuted, value: value ? String(value) : "", onChangeText: (text) => {
                    const formatted = formatCardDigits(text);
                    onChange(formatted);
                }, onSubmitEditing: onSubmitEditing, returnKeyType: returnKeyType, autoFocus: autoFocus, keyboardType: "number-pad", maxLength: 23, textAlign: "center" }), (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.metaRow, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.networkText, { color: cardNetwork ? theme.primaryLight : theme.textMuted }], children: cardNetwork ? `${cardNetwork.icon} · ${cardNetwork.name}` : enterCardNumberLabel }), (0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [styles.countText, { color: digits.length >= 13 ? theme.primaryLight : theme.textMuted }], children: [digits.length, " / ", digits.length > 16 ? 19 : 16] })] })] }));
}
const styles = react_native_1.StyleSheet.create({
    container: {
        width: "100%",
        maxWidth: 320,
        marginVertical: 16,
    },
    input: {
        width: "100%",
        borderBottomWidth: 2,
        fontSize: 22,
        fontWeight: "600",
        letterSpacing: 2,
        paddingVertical: 12,
        textAlign: "center",
    },
    metaRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: 8,
        paddingHorizontal: 4,
    },
    networkText: {
        fontSize: 11,
        fontWeight: "600",
    },
    countText: {
        fontSize: 11,
        fontWeight: "600",
    },
});
//# sourceMappingURL=CardInput.js.map