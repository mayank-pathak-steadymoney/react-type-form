"use strict";
"use client";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = ReceiptScreen;
const jsx_runtime_1 = require("react/jsx-runtime");
const utils_1 = require("../core/utils");
const visibility_1 = require("../core/visibility");
const context_1 = require("./context");
function ReceiptScreen({ config, moduleConfig, activeSteps, requestedFields, answers, resolveLabel, referenceId, onClose, lang, }) {
    const { t } = (0, context_1.useTypeformWeb)();
    const refIdLabel = t.refId;
    const receiptSummaryTitle = t.receiptSummaryTitle;
    const doneAndCloseLabel = t.doneAndClose;
    const isScopedSubmission = Boolean(requestedFields && requestedFields.length > 0);
    const receiptRows = (0, visibility_1.resolveReceiptFields)({
        configFields: config.receiptFields,
        requestedFields,
        activeSteps,
        moduleConfig,
    });
    return ((0, jsx_runtime_1.jsxs)("div", { className: "animate-slide-up-fade flex flex-col items-center text-center max-w-lg mx-auto space-y-8", children: [(0, jsx_runtime_1.jsx)("div", { className: "h-16 w-16 rounded-full bg-primary/20 border border-primary/50 flex items-center justify-center text-primary shadow-[0_0_24px_rgba(var(--primary-rgb),0.3)]", children: (0, jsx_runtime_1.jsx)("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "3", className: "h-8 w-8", children: (0, jsx_runtime_1.jsx)("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M4.5 12.75l6 6 9-13.5" }) }) }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("h3", { className: "font-serif text-2xl sm:text-3xl font-medium text-theme-primary", children: (0, utils_1.getLocalizedText)(config.title, lang) }), ((0, utils_1.getLocalizedText)(config.subtitle, lang) || referenceId) && ((0, jsx_runtime_1.jsxs)("p", { className: "font-sans text-xs text-theme-primary/50 mt-1", children: [(0, utils_1.getLocalizedText)(config.subtitle, lang), referenceId && ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, utils_1.getLocalizedText)(config.subtitle, lang) ? " " : "", refIdLabel, ":", " ", (0, jsx_runtime_1.jsx)("span", { className: "font-mono text-primary-light font-semibold", children: referenceId })] }))] }))] }), (0, jsx_runtime_1.jsxs)("div", { className: "w-full bg-background border border-primary/25 rounded-2xl p-6 text-left space-y-4 font-sans text-sm shadow-[0_12px_40px_rgba(var(--text-primary-rgb),0.05)]", children: [(0, jsx_runtime_1.jsx)("h4", { className: "font-serif text-primary-light font-bold text-center border-b border-primary-light/10 pb-3 tracking-widest text-xs uppercase", children: receiptSummaryTitle }), receiptRows.map((rf) => {
                        const val = answers[rf.key];
                        if (val === null || val === undefined || val === "")
                            return null;
                        const formattedVal = (0, utils_1.formatDisplayValue)(val, rf.display, lang, answers, resolveLabel, rf.key, rf.fieldType, {
                            currencyFractionDigits: 2,
                            rateDecimals: 4,
                            numberFractionDigits: 2,
                        });
                        return ((0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-2 py-1.5 border-b border-primary-light/10", children: [(0, jsx_runtime_1.jsx)("span", { className: "text-theme-primary/50", children: (0, utils_1.getLocalizedText)(rf.label, lang).replace(/:$/, "").trim() }), (0, jsx_runtime_1.jsx)("span", { className: "text-right text-theme-primary font-medium truncate max-w-[200px]", title: formattedVal, children: formattedVal })] }, rf.key));
                    }), !isScopedSubmission && config.repeatableSegmentReceipts?.map((segReceipt) => {
                        const iterations = answers[`__rs_${segReceipt.segmentKey}`] ?? [];
                        if (iterations.length === 0)
                            return null;
                        return iterations.map((iterData, iterIdx) => ((0, jsx_runtime_1.jsxs)("div", { className: "pt-3", children: [(0, jsx_runtime_1.jsxs)("h5", { className: "font-sans text-[10px] uppercase tracking-widest text-primary/60 font-bold pb-2 border-b border-primary-light/10", children: [(0, utils_1.getLocalizedText)(segReceipt.iterationLabel, lang), " #", iterIdx + 1] }), segReceipt.fields.map((rf) => {
                                    const val = iterData[rf.key];
                                    if (val === null || val === undefined || val === "")
                                        return null;
                                    const { baseKey } = (0, visibility_1.parseIteratedKey)(rf.key);
                                    const fieldType = moduleConfig?.fields[baseKey]?.type;
                                    const mergedAnswers = { ...answers, ...iterData };
                                    const formattedVal = (0, utils_1.formatDisplayValue)(val, rf.display, lang, mergedAnswers, resolveLabel, rf.key, fieldType, {
                                        currencyFractionDigits: 2,
                                        rateDecimals: 4,
                                        numberFractionDigits: 2,
                                    });
                                    return ((0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-2 py-1.5 border-b border-primary-light/10", children: [(0, jsx_runtime_1.jsx)("span", { className: "text-theme-primary/50", children: (0, utils_1.getLocalizedText)(rf.label, lang).replace(/:$/, "").trim() }), (0, jsx_runtime_1.jsx)("span", { className: "text-right text-theme-primary font-medium truncate max-w-[200px]", title: formattedVal, children: formattedVal })] }, rf.key));
                                })] }, `${segReceipt.segmentKey}-${iterIdx}`)));
                    })] }), (0, utils_1.getLocalizedText)(config.disclaimer, lang) && ((0, jsx_runtime_1.jsx)("p", { className: "font-sans text-[11px] text-theme-primary/40 leading-relaxed", children: (0, utils_1.getLocalizedText)(config.disclaimer, lang) })), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: onClose, className: "w-full bg-gradient-to-r from-primary to-primary-light text-background font-sans font-bold py-3.5 px-6 rounded-xl shadow-[0_0_20px_rgba(var(--primary-rgb),0.25)] hover:shadow-[0_0_30px_rgba(var(--primary-rgb),0.45)] hover:scale-[1.01] active:scale-[0.99] transition-all duration-300", children: doneAndCloseLabel })] }));
}
//# sourceMappingURL=ReceiptScreen.js.map