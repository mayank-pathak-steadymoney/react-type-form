"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = TabInput;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_native_1 = require("react-native");
const utils_1 = require("../../core/utils");
const context_1 = require("../context");
function TabInput({ value, resolvedOptions, onChange, lang, }) {
    const { theme } = (0, context_1.useTypeformNative)();
    return ((0, jsx_runtime_1.jsx)(react_native_1.View, { style: styles.grid, children: resolvedOptions.map((opt) => {
            const isSelected = value === opt.value;
            const subtitle = (0, utils_1.getLocalizedText)(opt.data?.subtitle, lang);
            return ((0, jsx_runtime_1.jsxs)(react_native_1.TouchableOpacity, { activeOpacity: 0.7, style: [
                    styles.tab,
                    {
                        backgroundColor: isSelected ? `${theme.primary}15` : theme.cardBackground,
                        borderColor: isSelected ? theme.primary : theme.border,
                    },
                ], onPress: () => onChange(opt.value), children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                            styles.tabText,
                            {
                                color: isSelected ? theme.primaryLight : theme.text,
                                fontWeight: isSelected ? "700" : "600",
                            },
                        ], children: (0, utils_1.getLocalizedText)(opt.label, lang) }), subtitle ? ((0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                            styles.subtitleText,
                            { color: isSelected ? theme.primaryLight : theme.textMuted },
                        ], children: subtitle })) : null] }, String(opt.value)));
        }) }));
}
const styles = react_native_1.StyleSheet.create({
    grid: {
        width: "100%",
        maxWidth: 360,
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
        marginVertical: 16,
        gap: 12,
    },
    tab: {
        width: "48%",
        paddingVertical: 16,
        paddingHorizontal: 12,
        borderRadius: 16,
        borderWidth: 1.5,
        alignItems: "center",
        justifyContent: "center",
    },
    tabText: {
        fontSize: 16,
        textAlign: "center",
    },
    subtitleText: {
        fontSize: 11,
        marginTop: 4,
        textAlign: "center",
    },
});
//# sourceMappingURL=TabInput.js.map