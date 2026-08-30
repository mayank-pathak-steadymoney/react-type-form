"use strict";
"use client";
Object.defineProperty(exports, "__esModule", { value: true });
exports.formatReviewValue = formatReviewValue;
exports.default = ReviewScreen;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const visibility_1 = require("../core/visibility");
const utils_1 = require("../core/utils");
const context_1 = require("./context");
function formatReviewValue(value, field, answers, resolveLabel, key) {
    if (value === null || value === undefined || value === "") {
        return "—";
    }
    if (field?.type === "address") {
        const lines = typeof value === "string" ? value.split("\n") : [];
        const formatted = lines.filter((line) => line.trim() !== "").join(", ");
        return formatted || "—";
    }
    if (Array.isArray(value)) {
        if (value.length === 0)
            return "—";
        return value
            .map((f) => (typeof f === "object" && f !== null && "name" in f ? f.name : String(f)))
            .join(", ");
    }
    if (typeof value === "object" && value !== null && "name" in value) {
        return value.name;
    }
    if (field?.display) {
        switch (field.display.format) {
            case "currency":
                return new Intl.NumberFormat("en-IN", {
                    style: "currency",
                    currency: field.display.currencyCode || "INR",
                    minimumFractionDigits: 0,
                }).format(Number(value) || 0);
            case "rate":
                return `1 ${answers.currency || "—"} = ${(Number(value) || 0).toFixed(4)} INR`;
            case "number":
                return Number(value).toLocaleString(undefined, {
                    minimumFractionDigits: 0,
                });
            case "text":
                return resolveLabel(key, value);
        }
    }
    return resolveLabel(key, value);
}
function ReviewScreen({ moduleConfig, activeSteps, answers, resolveLabel, onEditField, onSubmit, onClose, lang, }) {
    const { t } = (0, context_1.useTypeformWeb)();
    const groups = (0, react_1.useMemo)(() => {
        const resultGroups = [];
        let currentGroup = null;
        activeSteps.forEach((stepKey) => {
            const { baseKey, iteration } = (0, visibility_1.parseIteratedKey)(stepKey);
            const field = moduleConfig.fields[baseKey];
            if (!field)
                return;
            const value = answers[stepKey];
            const displayValue = formatReviewValue(value, field, answers, resolveLabel, stepKey);
            const isEditable = field.type !== "readonly" && !field.calculation;
            let segmentKey = null;
            let segmentLabel = "";
            if (moduleConfig.repeatableSegments) {
                for (const [key, seg] of Object.entries(moduleConfig.repeatableSegments)) {
                    if (seg.gateField === baseKey ||
                        seg.loopGateField === baseKey ||
                        seg.steps.includes(baseKey)) {
                        segmentKey = key;
                        const receiptConfig = moduleConfig.submission?.successScreen?.repeatableSegmentReceipts?.find((r) => r.segmentKey === key);
                        segmentLabel = receiptConfig?.iterationLabel
                            ? (0, utils_1.getLocalizedText)(receiptConfig.iterationLabel, lang)
                            : key.replace(/([A-Z])/g, " $1").trim();
                        break;
                    }
                }
            }
            const item = {
                stepKey,
                baseKey,
                field,
                value,
                displayValue,
                isEditable,
                iteration,
            };
            if (segmentKey) {
                const groupTitle = `${segmentLabel} #${iteration + 1}`;
                if (currentGroup &&
                    currentGroup.type === "repeatable" &&
                    currentGroup.title === groupTitle) {
                    currentGroup.items.push(item);
                }
                else {
                    currentGroup = {
                        type: "repeatable",
                        title: groupTitle,
                        items: [item],
                    };
                    resultGroups.push(currentGroup);
                }
            }
            else {
                if (currentGroup && currentGroup.type === "flat") {
                    currentGroup.items.push(item);
                }
                else {
                    currentGroup = {
                        type: "flat",
                        items: [item],
                    };
                    resultGroups.push(currentGroup);
                }
            }
        });
        return resultGroups;
    }, [activeSteps, moduleConfig, answers, resolveLabel, lang]);
    const reviewTitle = t?.typeform?.reviewYourDetails || "Review Your Details";
    const reviewSubtitle = t?.typeform?.reviewSubtitle || "Please verify your information before submitting";
    const editLabel = t?.typeform?.edit || "Edit";
    const cancelAndExitLabel = t?.typeform?.cancelAndExit || "Cancel & Exit";
    const confirmAndSubmitLabel = t?.typeform?.confirmAndSubmit || "Confirm & Submit Details";
    return ((0, jsx_runtime_1.jsxs)("div", { className: "animate-slide-up-fade w-full max-w-[640px] mx-auto space-y-6 md:space-y-8 select-none", children: [(0, jsx_runtime_1.jsxs)("div", { className: "text-center space-y-2", children: [(0, jsx_runtime_1.jsx)("h3", { className: "font-serif text-2xl sm:text-3xl font-medium text-primary-light tracking-wide", children: reviewTitle }), (0, jsx_runtime_1.jsx)("p", { className: "font-sans text-xs sm:text-sm text-theme-primary/55", children: reviewSubtitle })] }), (0, jsx_runtime_1.jsx)("div", { className: "space-y-6 max-h-[50vh] overflow-y-auto pr-1 custom-scrollbar", children: groups.map((group, gIdx) => ((0, jsx_runtime_1.jsxs)("div", { className: "space-y-2", children: [group.type === "repeatable" && group.title && ((0, jsx_runtime_1.jsx)("h4", { className: "font-sans text-[10px] uppercase tracking-widest text-primary/60 font-bold px-1 pt-2", children: group.title })), (0, jsx_runtime_1.jsx)("div", { className: "bg-background border border-theme-primary/[0.04] rounded-xl overflow-hidden divide-y divide-white/[0.04] shadow-[0_4px_20px_rgba(0,0,0,0.3)]", children: group.items.map((item) => ((0, jsx_runtime_1.jsxs)("div", { onClick: () => item.isEditable && onEditField(item.stepKey), className: `p-3.5 sm:p-4 flex items-center justify-between transition-all duration-200 group/item ${item.isEditable
                                    ? "cursor-pointer hover:bg-theme-primary/[0.02]"
                                    : "bg-primary-light/[0.1] opacity-75"}`, children: [(0, jsx_runtime_1.jsxs)("div", { className: "space-y-1.5 flex-1 min-w-0 pr-4", children: [(0, jsx_runtime_1.jsx)("div", { className: "font-sans text-[10px] font-semibold text-theme-primary/40 uppercase tracking-wide", children: (0, utils_1.getLocalizedText)(item.field.label, lang) }), (0, jsx_runtime_1.jsx)("div", { className: "font-sans text-xs sm:text-sm font-medium text-theme-primary break-words", children: item.displayValue })] }), item.isEditable && ((0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-1.5 text-primary/80 group-hover/item:text-primary opacity-40 group-hover/item:opacity-100 transition-all duration-200", children: [(0, jsx_runtime_1.jsx)("span", { className: "hidden sm:inline font-sans text-xs font-semibold", children: editLabel }), (0, jsx_runtime_1.jsx)("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2.5", className: "h-3.5 w-3.5", children: (0, jsx_runtime_1.jsx)("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" }) })] }))] }, item.stepKey))) })] }, gIdx))) }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-col sm:flex-row items-center gap-3 pt-4 border-t border-primary-light/10", children: [(0, jsx_runtime_1.jsx)("button", { onClick: onClose, type: "button", className: "w-full sm:w-auto h-11 px-5 rounded-xl bg-theme-primary/5 border border-theme-primary/5 text-theme-primary/70 hover:text-theme-primary hover:border-theme-primary/10 transition-all duration-300 font-sans text-xs sm:text-sm font-medium", children: cancelAndExitLabel }), (0, jsx_runtime_1.jsx)("button", { onClick: onSubmit, type: "button", className: "w-full flex-1 h-11 px-6 rounded-xl bg-gradient-to-r from-primary to-primary-light text-background font-sans font-bold text-xs sm:text-sm shadow-[0_0_15px_rgba(var(--primary-rgb),0.15)] hover:shadow-[0_0_25px_rgba(var(--primary-rgb),0.35)] transition-all duration-300 hover:scale-[1.01]", children: confirmAndSubmitLabel })] })] }));
}
//# sourceMappingURL=ReviewScreen.js.map