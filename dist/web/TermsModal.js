"use strict";
"use client";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = TermsModal;
const jsx_runtime_1 = require("react/jsx-runtime");
const context_1 = require("./context");
function TermsModal({ termsText, termsError, isSubmitting = false, style, onAgree, onCancel, }) {
    const { t } = (0, context_1.useTypeformWeb)();
    const termsTitle = t.termsAndConditions;
    const yourAgreementLabel = t.yourAgreement;
    const agreeLabel = t.agree;
    const cancelLabel = t.cancel;
    const hasTerms = Boolean(termsText && termsText.trim());
    if (termsText === undefined && !(termsError && termsError.trim())) {
        throw new Error("TermsModal requires either termsText or termsError when skipTerms is false.");
    }
    return ((0, jsx_runtime_1.jsxs)("div", { role: "dialog", "aria-modal": "true", "aria-label": termsTitle, style: style, className: "fixed inset-0 z-[55] bg-landing flex flex-col justify-between p-6 md:p-12 animate-fade-in select-none", children: [(0, jsx_runtime_1.jsx)("div", { className: "flex flex-col text-left max-w-4xl mx-auto w-full mb-6 shrink-0", children: (0, jsx_runtime_1.jsx)("h3", { className: "font-serif text-2xl md:text-3xl font-semibold text-theme-primary tracking-wide", children: termsTitle }) }), (0, jsx_runtime_1.jsxs)("div", { className: "flex-1 flex flex-col max-w-4xl mx-auto w-full mb-6 min-h-0", children: [(0, jsx_runtime_1.jsx)("h4", { className: "font-sans text-xs font-semibold text-theme-primary/45 uppercase tracking-wider mb-3 shrink-0", children: yourAgreementLabel }), (0, jsx_runtime_1.jsx)("div", { className: "flex-1 overflow-y-auto p-5 md:p-6 bg-primary-light/[0.03] border border-primary-light/10 rounded-3xl text-sm text-theme-primary/75 leading-relaxed whitespace-pre-wrap select-text custom-scrollbar", children: hasTerms ? (termsText) : ((0, jsx_runtime_1.jsx)("p", { className: "text-red-500 font-medium", children: termsError })) })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between max-w-4xl mx-auto w-full pt-4 border-t border-primary-light/10 shrink-0", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", disabled: !hasTerms || isSubmitting, onClick: onAgree, className: "h-11 px-8 rounded-full bg-gradient-to-r from-primary to-primary-light text-background font-sans font-bold text-xs sm:text-sm shadow-[0_0_15px_rgba(var(--primary-rgb),0.15)] hover:shadow-[0_0_25px_rgba(var(--primary-rgb),0.35)] transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100", children: agreeLabel }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: onCancel, className: "text-theme-primary/60 hover:text-theme-primary transition-all duration-300 font-sans text-xs sm:text-sm font-medium underline hover:no-underline cursor-pointer bg-transparent border-none p-0 outline-none", children: cancelLabel })] })] }));
}
//# sourceMappingURL=TermsModal.js.map