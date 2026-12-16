"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = DatePicker;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_native_1 = require("react-native");
const utils_1 = require("../../core/utils");
const context_1 = require("../context");
function DatePicker({ field, value, onChange, onSubmitEditing, returnKeyType = "next", autoFocus = true, lang, }) {
    const { theme, translations } = (0, context_1.useTypeformNative)();
    const handleTextChange = (text) => {
        let raw = text.replace(/[^\d]/g, "");
        if (raw.length > 8)
            raw = raw.slice(0, 8);
        let formatted = raw;
        if (raw.length > 4) {
            formatted = `${raw.slice(0, 2)}/${raw.slice(2, 4)}/${raw.slice(4)}`;
        }
        else if (raw.length > 2) {
            formatted = `${raw.slice(0, 2)}/${raw.slice(2)}`;
        }
        onChange(formatted);
    };
    return ((0, jsx_runtime_1.jsx)(react_native_1.View, { style: styles.container, children: (0, jsx_runtime_1.jsx)(react_native_1.TextInput, { style: [
                styles.input,
                {
                    color: theme.text,
                    borderBottomColor: theme.border,
                },
            ], placeholder: (0, utils_1.getLocalizedText)(field.placeholder, lang) || translations.datePlaceholder, placeholderTextColor: theme.textMuted, value: value ?? "", onChangeText: handleTextChange, onSubmitEditing: onSubmitEditing, returnKeyType: returnKeyType, autoFocus: autoFocus, keyboardType: "number-pad", maxLength: 10, textAlign: "center" }) }));
}
const styles = react_native_1.StyleSheet.create({
    container: {
        width: "100%",
        maxWidth: 260,
        marginVertical: 16,
    },
    input: {
        width: "100%",
        borderBottomWidth: 2,
        fontSize: 24,
        fontWeight: "600",
        letterSpacing: 2,
        paddingVertical: 12,
        textAlign: "center",
    },
});
//# sourceMappingURL=DatePicker.js.map