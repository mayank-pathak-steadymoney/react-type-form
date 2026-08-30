"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = ChoiceInput;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_native_1 = require("react-native");
const utils_1 = require("../../core/utils");
const context_1 = require("../context");
function ChoiceInput({ field, value, resolvedOptions, onChange, onAutoAdvance, lang, }) {
    const { theme } = (0, context_1.useTypeformNative)();
    return ((0, jsx_runtime_1.jsx)(react_native_1.View, { style: styles.grid, children: resolvedOptions.map((opt) => {
            const isSelected = value === opt.value;
            return ((0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { activeOpacity: 0.7, style: [
                    styles.button,
                    {
                        backgroundColor: isSelected ? `${theme.primary}15` : theme.cardBackground,
                        borderColor: isSelected ? theme.primary : theme.border,
                    },
                ], onPress: () => {
                    onChange(opt.value);
                    if (field.autoAdvance !== false) {
                        onAutoAdvance();
                    }
                }, children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                        styles.buttonText,
                        {
                            color: isSelected ? theme.primaryLight : theme.text,
                            fontWeight: isSelected ? "700" : "500",
                        },
                    ], children: (0, utils_1.getLocalizedText)(opt.label, lang) }) }, String(opt.value)));
        }) }));
}
const styles = react_native_1.StyleSheet.create({
    grid: {
        width: "100%",
        maxWidth: 340,
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
        marginVertical: 16,
        gap: 12,
    },
    button: {
        width: "48%",
        paddingVertical: 18,
        paddingHorizontal: 12,
        borderRadius: 16,
        borderWidth: 1.5,
        alignItems: "center",
        justifyContent: "center",
    },
    buttonText: {
        fontSize: 16,
        textAlign: "center",
    },
});
//# sourceMappingURL=ChoiceInput.js.map