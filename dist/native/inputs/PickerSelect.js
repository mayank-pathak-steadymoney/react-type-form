"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = PickerSelect;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const react_native_1 = require("react-native");
const react_native_safe_area_context_1 = require("react-native-safe-area-context");
const utils_1 = require("../../core/utils");
const context_1 = require("../context");
function PickerSelect({ options, value, onChange, placeholder, lang, }) {
    const { theme, translations } = (0, context_1.useTypeformNative)();
    const [modalVisible, setModalVisible] = (0, react_1.useState)(false);
    const [search, setSearch] = (0, react_1.useState)("");
    const selectedLabel = (0, react_1.useMemo)(() => {
        const opt = options.find((o) => o.value === value);
        return opt ? (0, utils_1.getLocalizedText)(opt.label, lang) : "";
    }, [options, value, lang]);
    const filteredOptions = (0, react_1.useMemo)(() => {
        if (!search.trim())
            return options;
        return options.filter((opt) => (0, utils_1.getLocalizedText)(opt.label, lang).toLowerCase().includes(search.toLowerCase()));
    }, [options, search, lang]);
    const selectOptionLabel = translations?.typeform?.selectOption || "Select an option";
    const typeToSearchLabel = translations?.typeform?.typeToSearch || "Type to search...";
    const closeLabel = translations?.typeform?.close || "Close";
    return ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.container, children: [(0, jsx_runtime_1.jsxs)(react_native_1.TouchableOpacity, { style: [
                    styles.selectorButton,
                    {
                        borderBottomColor: theme.border,
                    },
                ], onPress: () => {
                    setSearch("");
                    setModalVisible(true);
                }, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                            styles.selectorText,
                            {
                                color: selectedLabel ? theme.text : theme.textMuted,
                            },
                        ], numberOfLines: 1, children: selectedLabel || placeholder || selectOptionLabel }), (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.arrow, { color: theme.primaryLight }], children: "\u25BC" })] }), (0, jsx_runtime_1.jsx)(react_native_1.Modal, { visible: modalVisible, animationType: "slide", presentationStyle: "pageSheet", onRequestClose: () => setModalVisible(false), children: (0, jsx_runtime_1.jsxs)(react_native_safe_area_context_1.SafeAreaView, { style: [styles.modalSafe, { backgroundColor: theme.background }], children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.modalHeader, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.modalTitle, { color: theme.text }], children: placeholder || selectOptionLabel }), (0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { onPress: () => setModalVisible(false), style: styles.closeButton, children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.closeText, { color: theme.primaryLight }], children: closeLabel }) })] }), (0, jsx_runtime_1.jsx)(react_native_1.View, { style: [
                                styles.searchBox,
                                {
                                    backgroundColor: theme.cardBackground,
                                    borderColor: theme.border,
                                },
                            ], children: (0, jsx_runtime_1.jsx)(react_native_1.TextInput, { style: [styles.searchInput, { color: theme.text }], placeholder: typeToSearchLabel, placeholderTextColor: theme.textMuted, value: search, onChangeText: setSearch, autoCorrect: false, clearButtonMode: "while-editing" }) }), (0, jsx_runtime_1.jsx)(react_native_1.FlatList, { data: filteredOptions, keyExtractor: (item) => String(item.value), contentContainerStyle: styles.listContent, renderItem: ({ item }) => {
                                const isSelected = item.value === value;
                                return ((0, jsx_runtime_1.jsxs)(react_native_1.TouchableOpacity, { style: [
                                        styles.optionItem,
                                        {
                                            borderBottomColor: theme.border,
                                            backgroundColor: isSelected ? `${theme.primary}15` : "transparent",
                                        },
                                    ], onPress: () => {
                                        onChange(item.value);
                                        setModalVisible(false);
                                    }, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [
                                                styles.optionText,
                                                {
                                                    color: isSelected ? theme.primaryLight : theme.text,
                                                    fontWeight: isSelected ? "700" : "500",
                                                },
                                            ], children: (0, utils_1.getLocalizedText)(item.label, lang) }), isSelected ? ((0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.check, { color: theme.primaryLight }], children: "\u2713" })) : null] }));
                            } })] }) })] }));
}
const styles = react_native_1.StyleSheet.create({
    container: {
        width: "100%",
        maxWidth: 320,
        marginVertical: 16,
    },
    selectorButton: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        borderBottomWidth: 2,
        paddingVertical: 12,
        paddingHorizontal: 8,
    },
    selectorText: {
        fontSize: 22,
        fontWeight: "500",
        flex: 1,
        textAlign: "center",
    },
    arrow: {
        fontSize: 14,
        marginLeft: 8,
        opacity: 0.6,
    },
    modalSafe: {
        flex: 1,
    },
    modalHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 20,
        paddingVertical: 16,
        borderBottomWidth: react_native_1.StyleSheet.hairlineWidth,
        borderBottomColor: "rgba(0,0,0,0.1)",
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: "700",
    },
    closeButton: {
        padding: 6,
    },
    closeText: {
        fontSize: 16,
        fontWeight: "600",
    },
    searchBox: {
        margin: 16,
        borderRadius: 12,
        borderWidth: 1,
        paddingHorizontal: 12,
        paddingVertical: 8,
    },
    searchInput: {
        fontSize: 16,
        paddingVertical: 4,
    },
    listContent: {
        paddingBottom: 40,
    },
    optionItem: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: 16,
        paddingHorizontal: 20,
        borderBottomWidth: react_native_1.StyleSheet.hairlineWidth,
    },
    optionText: {
        fontSize: 16,
    },
    check: {
        fontSize: 18,
        fontWeight: "700",
    },
});
//# sourceMappingURL=PickerSelect.js.map