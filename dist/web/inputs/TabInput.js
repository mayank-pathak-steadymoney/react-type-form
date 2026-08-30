"use strict";
"use client";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = TabInput;
const jsx_runtime_1 = require("react/jsx-runtime");
const utils_1 = require("../../core/utils");
function TabInput({ field, value, resolvedOptions, onChange, lang, }) {
    return ((0, jsx_runtime_1.jsx)("div", { className: `grid gap-4 w-full max-w-lg ${resolvedOptions.length <= 2 ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-3"}`, children: resolvedOptions.map((opt) => ((0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => onChange(opt.value), className: `p-6 rounded-2xl border transition-all duration-300 font-sans text-base md:text-lg text-center flex flex-col justify-center items-center gap-2 outline-none ${value === opt.value
                ? "border-primary bg-primary/15 text-primary-light shadow-[0_0_20px_rgba(var(--primary-rgb),0.2)]"
                : "border-theme-primary/10 bg-theme-primary/[0.03] text-theme-primary/70 hover:border-theme-primary/20 hover:text-theme-primary"}`, children: [(0, jsx_runtime_1.jsx)("span", { className: "font-semibold", children: (0, utils_1.getLocalizedText)(opt.label, lang) }), (0, utils_1.getLocalizedText)(opt.data?.subtitle, lang) && ((0, jsx_runtime_1.jsx)("span", { className: "text-[10px] text-theme-primary/40 font-normal", children: (0, utils_1.getLocalizedText)(opt.data.subtitle, lang) }))] }, String(opt.value)))) }));
}
//# sourceMappingURL=TabInput.js.map