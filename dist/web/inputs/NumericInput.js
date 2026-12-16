"use strict";
"use client";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = NumericInput;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const utils_1 = require("../../core/utils");
const context_1 = require("../context");
function NumericInput({ field, value, answers, onChange, onKeyDown, lang, }) {
    const { t } = (0, context_1.useTypeformWeb)();
    const inputRef = (0, react_1.useRef)(null);
    (0, react_1.useEffect)(() => {
        if (inputRef.current) {
            inputRef.current.focus();
        }
    }, []);
    const prefixRaw = field.display?.prefixField
        ? answers?.[field.display.prefixField]
        : field.display?.prefix
            ? (0, utils_1.getLocalizedText)(field.display.prefix, lang)
            : field.display?.currencyCode;
    const prefixText = prefixRaw !== undefined && prefixRaw !== null && String(prefixRaw).trim() !== ""
        ? String(prefixRaw)
        : "";
    return ((0, jsx_runtime_1.jsxs)("div", { className: "relative w-full max-w-xs mx-auto flex items-center border-b-2 border-theme-primary/20 focus-within:border-primary transition-colors duration-300", children: [prefixText && ((0, jsx_runtime_1.jsx)("span", { className: "text-xl md:text-2xl text-primary-light font-bold font-sans mr-2", children: prefixText })), (0, jsx_runtime_1.jsx)("input", { ref: inputRef, type: "number", inputMode: "decimal", step: "any", onKeyDown: onKeyDown, placeholder: (0, utils_1.getLocalizedText)(field.placeholder, lang) || t.numericPlaceholder, value: value ?? "", onChange: (e) => onChange(e.target.value), className: "w-full bg-transparent text-theme-primary focus:outline-none text-3xl md:text-4xl py-2 text-center font-sans tracking-wide" })] }));
}
//# sourceMappingURL=NumericInput.js.map