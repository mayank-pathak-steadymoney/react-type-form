"use strict";
"use client";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = QuestionRenderer;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = __importDefault(require("react"));
const SearchableSelect_1 = __importDefault(require("./inputs/SearchableSelect"));
const DatePicker_1 = __importDefault(require("./inputs/DatePicker"));
const TabInput_1 = __importDefault(require("./inputs/TabInput"));
const ChoiceInput_1 = __importDefault(require("./inputs/ChoiceInput"));
const NumericInput_1 = __importDefault(require("./inputs/NumericInput"));
const TextInput_1 = __importDefault(require("./inputs/TextInput"));
const CardInput_1 = __importDefault(require("./inputs/CardInput"));
const ReadonlyInput_1 = __importDefault(require("./inputs/ReadonlyInput"));
const UploadInput_1 = __importDefault(require("./inputs/UploadInput"));
const AddressInput_1 = __importDefault(require("./inputs/AddressInput"));
const utils_1 = require("../core/utils");
const context_1 = require("./context");
function QuestionRenderer({ field, fieldKey, value, answers, resolvedOptions, error, resolvedDescription, label, onChange, onAutoAdvance, onKeyDown, lang, }) {
    const { t } = (0, context_1.useTypeformWeb)();
    const displayLabel = label || (0, utils_1.getLocalizedText)(field.label, lang);
    const safeHelpUrl = (0, utils_1.sanitizeHelpUrl)((0, utils_1.getLocalizedText)(field.helpUrl, lang));
    const [showHelp, setShowHelp] = react_1.default.useState(false);
    react_1.default.useEffect(() => {
        setShowHelp(false);
        if (!safeHelpUrl)
            return;
        const timer = setTimeout(() => {
            setShowHelp(true);
        }, 2000);
        return () => clearTimeout(timer);
    }, [fieldKey, value, safeHelpUrl]);
    return ((0, jsx_runtime_1.jsxs)("div", { className: "animate-slide-up-fade flex flex-col items-center text-center space-y-8 md:space-y-10", children: [(0, jsx_runtime_1.jsxs)("h3", { className: "font-serif text-2xl sm:text-3xl md:text-4xl leading-tight font-medium text-theme-primary max-w-xl flex items-center justify-center gap-3", children: [(0, jsx_runtime_1.jsx)("span", { children: displayLabel }), safeHelpUrl && ((0, jsx_runtime_1.jsx)("a", { href: safeHelpUrl, target: "_blank", rel: "noopener noreferrer", className: `
              inline-flex items-center justify-center
              w-12 h-12 rounded-full text-xl font-sans font-semibold
              bg-primary-light/[0.04] border border-primary-light/[0.04] text-primary-light/80
              hover:bg-primary-light/20 hover:scale-105 active:scale-95
              shadow-sm shadow-primary-light/5
              transition-all duration-500 ease-out transform
              ${showHelp
                            ? "opacity-100 scale-100 translate-y-0"
                            : "opacity-0 scale-75 translate-y-2 pointer-events-none"}
            `, title: "Need help understanding this question?", children: "?" }))] }), resolvedDescription && ((0, jsx_runtime_1.jsx)("p", { className: "font-sans text-xs sm:text-sm text-theme-primary/55 max-w-md", children: resolvedDescription })), (0, jsx_runtime_1.jsxs)("div", { className: "w-full flex justify-center py-4", children: [field.type === "tab" && ((0, jsx_runtime_1.jsx)(TabInput_1.default, { field: field, value: value, resolvedOptions: resolvedOptions, onChange: onChange, lang: lang })), field.type === "choice" && ((0, jsx_runtime_1.jsx)(ChoiceInput_1.default, { field: field, value: value, resolvedOptions: resolvedOptions, onChange: onChange, onAutoAdvance: onAutoAdvance, lang: lang })), field.type === "dropdown" && ((0, jsx_runtime_1.jsx)(SearchableSelect_1.default, { options: resolvedOptions, value: value, placeholder: (0, utils_1.getLocalizedText)(field.placeholder, lang), lang: lang, onChange: (val) => {
                            onChange(val);
                            if (field.autoAdvance) {
                                onAutoAdvance();
                            }
                        }, autoFocus: true })), field.type === "numeric" && ((0, jsx_runtime_1.jsx)(NumericInput_1.default, { field: field, value: value, answers: answers, onChange: onChange, onKeyDown: onKeyDown, lang: lang })), field.type === "text" && ((0, jsx_runtime_1.jsx)(TextInput_1.default, { field: field, value: value, onChange: onChange, onKeyDown: onKeyDown, lang: lang })), field.type === "date" && ((0, jsx_runtime_1.jsx)(DatePicker_1.default, { value: value ?? "", onChange: onChange, placeholder: (0, utils_1.getLocalizedText)(field.placeholder, lang) || t.datePlaceholder, onKeyDown: onKeyDown, label: (0, utils_1.getLocalizedText)(field.label, lang), defaultYear: field.defaultYear, lang: lang })), field.type === "address" && ((0, jsx_runtime_1.jsx)(AddressInput_1.default, { field: field, value: value ?? "", onChange: onChange, onKeyDown: onKeyDown, lang: lang })), field.type === "card" && ((0, jsx_runtime_1.jsx)(CardInput_1.default, { field: field, value: value, onChange: onChange, onKeyDown: onKeyDown, lang: lang })), field.type === "readonly" && ((0, jsx_runtime_1.jsx)(ReadonlyInput_1.default, { field: field, value: value, answers: answers, lang: lang })), field.type === "upload" && ((0, jsx_runtime_1.jsx)(UploadInput_1.default, { field: field, value: value, onChange: onChange, lang: lang }))] }), (0, utils_1.getLocalizedText)(field.hint, lang) && field.type !== "readonly" && ((0, jsx_runtime_1.jsx)("p", { className: "font-sans text-xs text-theme-primary/40 max-w-md", children: (0, utils_1.getLocalizedText)(field.hint, lang) })), error && ((0, jsx_runtime_1.jsxs)("div", { className: "font-sans text-xs sm:text-sm text-primary-light bg-primary-light/10 px-4 py-2.5 rounded-lg border border-primary-light/30 max-w-md flex items-center gap-2 animate-bounce", children: [(0, jsx_runtime_1.jsx)("span", { children: "\u26A0" }), (0, jsx_runtime_1.jsx)("span", { children: error })] }))] }, fieldKey));
}
//# sourceMappingURL=QuestionRenderer.js.map