"use strict";
"use client";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = FormFooter;
const jsx_runtime_1 = require("react/jsx-runtime");
const context_1 = require("./context");
function FormFooter({ footerStyle, isEditingFromReview, currentStepIndex, displayedTotal, isWiggling, progressPercent, currentFieldType, nonDeferredStepsLength, activeStepsLength, skipReview = false, onBack, onCancelEdit, onUploadLater, onNext, onSaveAndReturn, }) {
    const { t } = (0, context_1.useTypeformWeb)();
    const cancelLabel = t.cancel;
    const backLabel = t.back;
    const editingDetailLabel = t.editingDetail;
    const questionOfTemplate = t.questionOf;
    const completeLabel = t.complete;
    const uploadLaterLabel = t.uploadLater;
    const orPressLabel = t.orPress;
    const saveAndReturnLabel = t.saveAndReturn;
    const reviewDetailsLabel = t.reviewDetails;
    const submitLabel = t.submit;
    const nextLabel = t.next;
    return ((0, jsx_runtime_1.jsxs)("footer", { style: footerStyle, className: "relative shrink-0 px-6 py-4 md:px-10 border-t border-primary-light/10 bg-background md:bg-background/90 backdrop-blur-md flex items-center justify-between z-40 select-none transition-all duration-100", children: [(0, jsx_runtime_1.jsx)("div", { className: "flex-1 flex justify-start", children: isEditingFromReview ? ((0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: onCancelEdit, className: "h-11 px-4 flex items-center gap-1 rounded-xl bg-theme-primary/5 border border-theme-primary/5 text-theme-primary/70 hover:text-theme-primary hover:border-theme-primary/10 transition-all duration-300 font-sans text-xs sm:text-sm font-medium", children: ["\u2190 ", cancelLabel] })) : (currentStepIndex > 0 && ((0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: onBack, className: "h-11 px-4 flex items-center gap-1 rounded-xl bg-theme-primary/5 border border-theme-primary/5 text-theme-primary/70 hover:text-theme-primary hover:border-theme-primary/10 transition-all duration-300 font-sans text-xs sm:text-sm font-medium", children: ["\u2190 ", backLabel] }))) }), (0, jsx_runtime_1.jsx)("div", { className: "text-center font-sans text-[10px] sm:text-xs tracking-wider uppercase font-bold select-none leading-tight py-1", children: isEditingFromReview ? ((0, jsx_runtime_1.jsx)("div", { className: "text-primary-light", children: editingDetailLabel })) : ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)("div", { className: `text-primary-light ${isWiggling ? "animate-zoom-wiggle" : ""}`, children: questionOfTemplate
                                .replace("{current}", String(currentStepIndex + 1))
                                .replace("{total}", String(displayedTotal)) }), (0, jsx_runtime_1.jsxs)("div", { className: "text-theme-primary/40 mt-0.5", children: [progressPercent, "% ", completeLabel] })] })) }), (0, jsx_runtime_1.jsxs)("div", { className: "flex-1 flex justify-end items-center gap-3", children: [currentFieldType === "upload" &&
                        currentStepIndex < nonDeferredStepsLength &&
                        currentStepIndex < activeStepsLength - 1 && ((0, jsx_runtime_1.jsx)("button", { type: "button", onClick: onUploadLater, className: "h-11 px-4 rounded-xl border border-primary/30 bg-primary/5 text-primary-light hover:bg-primary/10 transition-all duration-300 font-sans text-xs sm:text-sm font-medium hover:scale-[1.02] active:scale-[0.98]", children: uploadLaterLabel })), (0, jsx_runtime_1.jsxs)("span", { className: "hidden md:inline font-sans text-xs text-theme-primary/40", children: [orPressLabel, " ", (0, jsx_runtime_1.jsx)("kbd", { className: "bg-theme-primary/10 px-1.5 py-0.5 rounded text-theme-primary/60", children: "Enter \u21B5" })] }), isEditingFromReview ? ((0, jsx_runtime_1.jsx)("button", { type: "button", onClick: onSaveAndReturn, className: "h-11 px-5 sm:px-6 rounded-xl bg-gradient-to-r from-primary to-primary-light text-background font-sans font-bold text-xs sm:text-sm shadow-[0_0_15px_rgba(var(--primary-rgb),0.15)] hover:shadow-[0_0_25px_rgba(var(--primary-rgb),0.35)] transition-all duration-300 flex items-center gap-1 hover:scale-[1.02]", children: saveAndReturnLabel })) : ((0, jsx_runtime_1.jsx)("button", { type: "button", onClick: onNext, className: "h-11 px-5 sm:px-6 rounded-xl bg-gradient-to-r from-primary to-primary-light text-background font-sans font-bold text-xs sm:text-sm shadow-[0_0_15px_rgba(var(--primary-rgb),0.15)] hover:shadow-[0_0_25px_rgba(var(--primary-rgb),0.35)] transition-all duration-300 flex items-center gap-1 hover:scale-[1.02]", children: currentStepIndex === activeStepsLength - 1
                            ? skipReview
                                ? submitLabel
                                : reviewDetailsLabel
                            : `${nextLabel} →` }))] })] }));
}
//# sourceMappingURL=FormFooter.js.map