"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = QuestionRenderer;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const react_native_1 = require("react-native");
const TextInput_1 = __importDefault(require("./inputs/TextInput"));
const NumericInput_1 = __importDefault(require("./inputs/NumericInput"));
const CardInput_1 = __importDefault(require("./inputs/CardInput"));
const DatePicker_1 = __importDefault(require("./inputs/DatePicker"));
const PickerSelect_1 = __importDefault(require("./inputs/PickerSelect"));
const ChoiceInput_1 = __importDefault(require("./inputs/ChoiceInput"));
const TabInput_1 = __importDefault(require("./inputs/TabInput"));
const AddressInput_1 = __importDefault(require("./inputs/AddressInput"));
const ReadonlyInput_1 = __importDefault(require("./inputs/ReadonlyInput"));
const UploadInput_1 = __importDefault(require("./inputs/UploadInput"));
const utils_1 = require("../core/utils");
const context_1 = require("./context");
function QuestionRenderer({ field, fieldKey, value, answers, resolvedOptions, error, resolvedDescription, label, onChange, onAutoAdvance, onSubmitEditing, lang, }) {
    const { theme, onOpenUrl } = (0, context_1.useTypeformNative)();
    const displayLabel = label || (0, utils_1.getLocalizedText)(field.label, lang);
    const safeHelpUrl = (0, utils_1.sanitizeHelpUrl)((0, utils_1.getLocalizedText)(field.helpUrl, lang));
    const [showHelp, setShowHelp] = (0, react_1.useState)(false);
    (0, react_1.useEffect)(() => {
        setShowHelp(false);
        if (!safeHelpUrl)
            return;
        const timer = setTimeout(() => {
            setShowHelp(true);
        }, 2000);
        return () => clearTimeout(timer);
    }, [fieldKey, value, safeHelpUrl]);
    const handleOpenHelp = () => {
        if (!safeHelpUrl)
            return;
        if (onOpenUrl) {
            onOpenUrl(safeHelpUrl);
        }
        else {
            void react_native_1.Linking.openURL(safeHelpUrl);
        }
    };
    return ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.container, children: [(0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.titleRow, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.title, { color: theme.text }], children: displayLabel }), safeHelpUrl && showHelp ? ((0, jsx_runtime_1.jsx)(react_native_1.TouchableOpacity, { onPress: handleOpenHelp, accessibilityLabel: "Open help link", style: [
                            styles.helpButton,
                            {
                                borderColor: `${theme.primaryLight}40`,
                                backgroundColor: `${theme.primaryLight}12`,
                            },
                        ], children: (0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.helpButtonText, { color: theme.primaryLight }], children: "?" }) })) : null] }), resolvedDescription ? ((0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.description, { color: theme.textSecondary }], children: resolvedDescription })) : null, (0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.inputWrapper, children: [field.type === "tab" && ((0, jsx_runtime_1.jsx)(TabInput_1.default, { field: field, value: value, resolvedOptions: resolvedOptions, onChange: onChange, lang: lang })), field.type === "choice" && ((0, jsx_runtime_1.jsx)(ChoiceInput_1.default, { field: field, value: value, resolvedOptions: resolvedOptions, onChange: onChange, onAutoAdvance: onAutoAdvance, lang: lang })), field.type === "dropdown" && ((0, jsx_runtime_1.jsx)(PickerSelect_1.default, { options: resolvedOptions, value: value, placeholder: (0, utils_1.getLocalizedText)(field.placeholder, lang), lang: lang, onChange: (val) => {
                            onChange(val);
                            if (field.autoAdvance) {
                                onAutoAdvance();
                            }
                        } })), field.type === "numeric" && ((0, jsx_runtime_1.jsx)(NumericInput_1.default, { field: field, value: value, answers: answers, onChange: onChange, onSubmitEditing: onSubmitEditing, lang: lang })), field.type === "text" && ((0, jsx_runtime_1.jsx)(TextInput_1.default, { field: field, value: value, onChange: onChange, onSubmitEditing: onSubmitEditing, lang: lang })), field.type === "date" && ((0, jsx_runtime_1.jsx)(DatePicker_1.default, { field: field, value: value ?? "", onChange: onChange, onSubmitEditing: onSubmitEditing, lang: lang })), field.type === "address" && ((0, jsx_runtime_1.jsx)(AddressInput_1.default, { field: field, value: value ?? "", onChange: onChange, lang: lang })), field.type === "card" && ((0, jsx_runtime_1.jsx)(CardInput_1.default, { field: field, value: value, onChange: onChange, onSubmitEditing: onSubmitEditing, lang: lang })), field.type === "readonly" && ((0, jsx_runtime_1.jsx)(ReadonlyInput_1.default, { field: field, value: value, answers: answers, lang: lang })), field.type === "upload" && ((0, jsx_runtime_1.jsx)(UploadInput_1.default, { field: field, value: value, onChange: onChange, lang: lang }))] }), (0, utils_1.getLocalizedText)(field.hint, lang) && field.type !== "readonly" ? ((0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.hint, { color: theme.textMuted }], children: (0, utils_1.getLocalizedText)(field.hint, lang) })) : null, error ? ((0, jsx_runtime_1.jsx)(react_native_1.View, { style: [styles.errorContainer, { backgroundColor: theme.errorBackground, borderColor: theme.error }], children: (0, jsx_runtime_1.jsxs)(react_native_1.Text, { style: [styles.errorText, { color: theme.error }], children: ["\u26A0 ", error] }) })) : null] }, fieldKey));
}
const styles = react_native_1.StyleSheet.create({
    container: {
        width: "100%",
        alignItems: "center",
        paddingHorizontal: 20,
        paddingVertical: 16,
    },
    titleRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        flexWrap: "wrap",
        gap: 8,
        marginBottom: 8,
    },
    title: {
        fontSize: 22,
        fontWeight: "700",
        textAlign: "center",
    },
    helpButton: {
        width: 30,
        height: 30,
        borderRadius: 15,
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center",
    },
    helpButtonText: {
        fontSize: 15,
        fontWeight: "700",
    },
    description: {
        fontSize: 13,
        textAlign: "center",
        marginBottom: 12,
        maxWidth: 320,
        lineHeight: 18,
    },
    inputWrapper: {
        width: "100%",
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 8,
    },
    hint: {
        fontSize: 12,
        textAlign: "center",
        marginTop: 8,
        maxWidth: 300,
    },
    errorContainer: {
        marginTop: 14,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 8,
        borderWidth: 1,
    },
    errorText: {
        fontSize: 12,
        fontWeight: "600",
    },
});
//# sourceMappingURL=QuestionRenderer.js.map