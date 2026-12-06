"use strict";
"use client";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = ReadonlyInput;
const jsx_runtime_1 = require("react/jsx-runtime");
const utils_1 = require("../../core/utils");
function ReadonlyInput({ field, value, answers, lang, }) {
    return ((0, jsx_runtime_1.jsxs)("div", { className: "flex flex-col items-center justify-center p-8 bg-theme-primary/[0.03] rounded-3xl border border-primary/20 animate-pulse-primary max-w-md w-full", children: [(0, jsx_runtime_1.jsx)("span", { className: "font-sans text-3xl md:text-5xl text-primary-light font-medium tracking-tight", children: (0, utils_1.formatDisplayValue)(value, field.display, lang, answers, undefined, "", field.type, {
                    currencyFractionDigits: 2,
                    rateDecimals: 2,
                }) }), field.hint && ((0, jsx_runtime_1.jsx)("span", { className: "font-sans text-xs text-theme-primary/40 mt-3", children: (0, utils_1.getLocalizedText)(field.hint, lang) }))] }));
}
//# sourceMappingURL=ReadonlyInput.js.map