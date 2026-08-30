"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = TextInput;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_native_1 = require("react-native");
const utils_1 = require("../../core/utils");
const context_1 = require("../context");
function TextInput({ field, value, onChange, lang, }) {
    const { theme } = (0, context_1.useTypeformNative)();
    let autoCap = "none";
    if (field.autoCapitalize) {
        autoCap = field.autoCapitalize;
    }
    return ((0, jsx_runtime_1.jsx)(react_native_1.TextInput, { style: [
            styles.input,
            {
                color: theme.text,
                borderBottomColor: theme.border,
            },
        ], placeholder: (0, utils_1.getLocalizedText)(field.placeholder, lang), placeholderTextColor: theme.textMuted, value: value ? String(value) : "", onChangeText: (text) => {
            let val = text;
            if (field.autoCapitalize === "characters") {
                val = val.toUpperCase();
            }
            onChange(val);
        }, autoCapitalize: autoCap, maxLength: field.validation?.maxLength, textAlign: "center" }));
}
const styles = react_native_1.StyleSheet.create({
    input: {
        width: "100%",
        maxWidth: 320,
        borderBottomWidth: 2,
        fontSize: 24,
        fontWeight: "500",
        paddingVertical: 12,
        paddingHorizontal: 8,
        marginVertical: 16,
        textAlign: "center",
    },
});
//# sourceMappingURL=TextInput.js.map