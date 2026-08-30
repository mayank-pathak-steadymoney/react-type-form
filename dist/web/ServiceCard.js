"use strict";
"use client";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = ServiceCard;
const jsx_runtime_1 = require("react/jsx-runtime");
const context_1 = require("./context");
function ServiceCard({ title, description, isActive = false, icon, onClick, onLoginRequired, moduleKey, }) {
    const { t, user, authLoading } = (0, context_1.useTypeformWeb)();
    const handleCardClick = (e) => {
        if (authLoading) {
            e.preventDefault();
            return;
        }
        if (!user && onLoginRequired) {
            e.preventDefault();
            onLoginRequired(moduleKey);
        }
        else {
            onClick?.();
        }
    };
    const handleKeyDown = (e) => {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            if (authLoading)
                return;
            if (!user && onLoginRequired) {
                onLoginRequired(moduleKey);
            }
            else {
                onClick?.();
            }
        }
    };
    const loginToProceedLabel = t?.typeform?.loginToProceed || "Login to proceed";
    return ((0, jsx_runtime_1.jsxs)("button", { type: "button", tabIndex: 0, onClick: handleCardClick, onKeyDown: handleKeyDown, className: `group relative flex flex-row items-center gap-4 p-5 sm:p-6 rounded-2xl border transition-all duration-300 bg-theme-primary/[0.04] backdrop-blur-md cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-primary/70 text-left
        lg:flex-col lg:items-start lg:gap-0 lg:p-8 lg:h-[270px] lg:justify-between
        ${isActive
            ? "border-primary/45 shadow-[0_0_20px_rgba(var(--primary-rgb),0.12)] hover:border-primary/60 hover:shadow-[0_0_28px_rgba(var(--primary-rgb),0.18)]"
            : "border-theme-primary/[0.06] hover:border-theme-primary/[0.15] hover:bg-theme-primary/[0.06] hover:shadow-[0_4px_30px_rgba(var(--text-primary-rgb),0.02)]"}`, children: [(0, jsx_runtime_1.jsx)("div", { className: "shrink-0 lg:mb-4", children: icon ? ((0, jsx_runtime_1.jsx)("div", { className: "inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/5 border border-primary/10 text-primary transition-all duration-300 ease-in-out group-hover:bg-primary/10 group-hover:border-primary/30 group-hover:scale-110", children: icon })) : ((0, jsx_runtime_1.jsx)("div", { className: "inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/5 border border-primary/10 text-primary transition-all duration-300 ease-in-out group-hover:bg-primary/10 group-hover:border-primary/30 group-hover:scale-110", children: (0, jsx_runtime_1.jsxs)("svg", { width: "24", height: "24", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", children: [(0, jsx_runtime_1.jsx)("path", { d: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" }), (0, jsx_runtime_1.jsx)("polyline", { points: "14 2 14 8 20 8" })] }) })) }), (0, jsx_runtime_1.jsxs)("div", { className: "flex-1 min-w-0 lg:flex-initial lg:w-full lg:mt-2", children: [(0, jsx_runtime_1.jsx)("h3", { className: "font-serif text-lg sm:text-xl text-theme-primary font-medium group-hover:text-primary-light transition-colors duration-300", children: title }), (0, jsx_runtime_1.jsx)("p", { className: "mt-1.5 font-sans text-xs sm:text-sm leading-relaxed text-theme-primary/55", children: description }), !user && !authLoading && onLoginRequired && ((0, jsx_runtime_1.jsx)("div", { className: "mt-3.5 sm:hidden", children: (0, jsx_runtime_1.jsxs)("div", { className: "inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-sans text-xs font-semibold border transition-all duration-300 bg-theme-primary/[0.04] border-theme-primary/[0.15] text-theme-primary/95 group-hover:bg-primary group-hover:border-primary group-hover:text-background group-hover:shadow-[0_0_15px_rgba(var(--primary-rgb),0.3)]", children: [loginToProceedLabel, (0, jsx_runtime_1.jsx)("span", { className: "transition-transform duration-300 group-hover:translate-x-0.5", children: "\u2192" })] }) }))] }), authLoading ? ((0, jsx_runtime_1.jsx)("div", { className: "shrink-0 lg:self-end lg:mt-3 h-9 w-9 rounded-full bg-theme-primary/[0.04] animate-pulse" })) : user || !onLoginRequired ? ((0, jsx_runtime_1.jsx)("div", { className: "shrink-0 group-hover:scale-105 transition-transform duration-300 lg:self-end lg:mt-3", "aria-hidden": "true", children: (0, jsx_runtime_1.jsx)("div", { className: "flex h-9 w-9 items-center justify-center rounded-full bg-primary text-background shadow-[0_2px_10px_rgba(var(--primary-rgb),0.2)] transition-colors duration-300 hover:bg-primary-light", children: (0, jsx_runtime_1.jsx)("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2.5", className: "h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5", children: (0, jsx_runtime_1.jsx)("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" }) }) }) })) : ((0, jsx_runtime_1.jsx)("div", { className: "hidden sm:block shrink-0 lg:self-end lg:mt-3", children: (0, jsx_runtime_1.jsxs)("div", { className: "inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-sans text-xs font-semibold border transition-all duration-300 bg-theme-primary/[0.04] border-theme-primary/[0.15] text-theme-primary/95 group-hover:bg-primary group-hover:border-primary group-hover:text-background group-hover:shadow-[0_0_15px_rgba(var(--primary-rgb),0.3)]", children: [loginToProceedLabel, (0, jsx_runtime_1.jsx)("span", { className: "transition-transform duration-300 group-hover:translate-x-0.5", children: "\u2192" })] }) }))] }));
}
//# sourceMappingURL=ServiceCard.js.map