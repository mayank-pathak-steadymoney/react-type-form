"use strict";
"use client";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = FormHeader;
const jsx_runtime_1 = require("react/jsx-runtime");
const context_1 = require("./context");
function FormHeader({ progressPercent, onClose, logo, title, hideCloseButton = false, }) {
    const { t } = (0, context_1.useTypeformWeb)();
    const escText = t.pressEscToExit;
    const escParts = escText.includes("Esc") ? escText.split("Esc") : [escText, ""];
    return ((0, jsx_runtime_1.jsxs)("header", { className: "relative shrink-0 flex items-center justify-between px-6 py-4 md:px-10 border-b border-primary-light/10 bg-background/90 backdrop-blur-md z-40 select-none", children: [(0, jsx_runtime_1.jsx)("div", { className: "absolute inset-y-0 left-0 bg-gradient-to-r from-primary/10 to-primary-light/5 transition-all duration-300 ease-out -z-10", style: { width: `${progressPercent}%` } }), (0, jsx_runtime_1.jsx)("div", { className: "absolute bottom-0 left-0 h-[3px] bg-gradient-to-r from-primary to-primary-light transition-all duration-300 ease-out z-50", style: { width: `${progressPercent}%` } }), logo ? (logo) : ((0, jsx_runtime_1.jsx)("div", { className: "font-serif text-lg font-bold tracking-tight text-theme-primary", children: title ?? t.formTitle })), !hideCloseButton && ((0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-4", children: [(0, jsx_runtime_1.jsxs)("span", { className: "hidden sm:inline font-sans text-xs text-theme-primary/50", children: [escParts[0], (0, jsx_runtime_1.jsx)("kbd", { className: "bg-theme-primary/10 px-1.5 py-0.5 rounded text-theme-primary/80", children: "Esc" }), escParts[1]] }), (0, jsx_runtime_1.jsx)("button", { onClick: onClose, type: "button", "aria-label": "Close form", className: "h-10 w-10 flex items-center justify-center rounded-full bg-theme-primary/[0.04] border border-theme-primary/5 text-theme-primary/60 hover:text-theme-primary hover:border-theme-primary/20 transition-all duration-300", children: "\u2715" })] }))] }));
}
//# sourceMappingURL=FormHeader.js.map