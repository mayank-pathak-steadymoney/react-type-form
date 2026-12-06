"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = ReadonlyInput;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_native_1 = require("react-native");
const utils_1 = require("../../core/utils");
const context_1 = require("../context");
function ReadonlyInput({ field, value, answers, lang, }) {
    const { theme } = (0, context_1.useTypeformNative)();
    return ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: [
            styles.card,
            {
                backgroundColor: theme.cardBackground,
                borderColor: theme.border,
            },
        ], children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.valueText, { color: theme.primaryLight }], children: (0, utils_1.formatDisplayValue)(value, field.display, lang, answers, undefined, "", field.type, {
                    currencyFractionDigits: 2,
                    rateDecimals: 2,
                }) }), field.hint ? ((0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.hintText, { color: theme.textMuted }], children: (0, utils_1.getLocalizedText)(field.hint, lang) })) : null] }));
}
const styles = react_native_1.StyleSheet.create({
    card: {
        width: "100%",
        maxWidth: 320,
        paddingVertical: 24,
        paddingHorizontal: 20,
        borderRadius: 20,
        borderWidth: 1.5,
        alignItems: "center",
        justifyContent: "center",
        marginVertical: 16,
    },
    valueText: {
        fontSize: 28,
        fontWeight: "700",
    },
    hintText: {
        fontSize: 12,
        marginTop: 8,
        textAlign: "center",
    },
});
//# sourceMappingURL=ReadonlyInput.js.map