"use strict";
"use client";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = ChoiceInput;
const jsx_runtime_1 = require("react/jsx-runtime");
const utils_1 = require("../../core/utils");
function ChoiceInput({ field, value, resolvedOptions, onChange, onAutoAdvance, lang, }) {
    return ((0, jsx_runtime_1.jsx)("div", { className: "grid grid-cols-2 gap-4 w-full max-w-sm", children: resolvedOptions.map((opt) => ((0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => {
                onChange(opt.value);
                if (field.autoAdvance !== false) {
                    onAutoAdvance();
                }
            }, className: `p-5 rounded-2xl border transition-all duration-300 font-sans text-lg text-center outline-none ${value === opt.value
                ? "border-primary bg-primary/15 text-primary-light shadow-[0_0_20px_rgba(var(--primary-rgb),0.2)]"
                : "border-theme-primary/10 bg-theme-primary/[0.03] text-theme-primary/70 hover:border-theme-primary/20 hover:text-theme-primary"}`, children: (0, jsx_runtime_1.jsx)("span", { className: "font-semibold", children: (0, utils_1.getLocalizedText)(opt.label, lang) }) }, String(opt.value)))) }));
}
//# sourceMappingURL=ChoiceInput.js.map