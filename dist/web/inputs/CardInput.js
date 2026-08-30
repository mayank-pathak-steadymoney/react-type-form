"use strict";
"use client";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = CardInput;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const utils_1 = require("../../core/utils");
const context_1 = require("../context");
function formatCardNumber(raw, prevCursor = raw.length) {
    const digits = raw.replace(/[^\d]/g, "").slice(0, 19);
    const parts = [];
    for (let i = 0; i < digits.length; i += 4) {
        parts.push(digits.substring(i, i + 4));
    }
    const formatted = parts.join(" ");
    const rawBefore = raw.slice(0, prevCursor);
    const digitsBefore = rawBefore.replace(/[^\d]/g, "").length;
    let cursor = 0;
    let counted = 0;
    for (let i = 0; i < formatted.length && counted < digitsBefore; i++) {
        cursor = i + 1;
        if (formatted[i] !== " ")
            counted++;
    }
    return { formatted, cursor };
}
function detectCardNetwork(value) {
    const d = value.replace(/\s/g, "");
    if (d.length === 0)
        return null;
    const n2 = parseInt(d.slice(0, 2), 10);
    const n4 = parseInt(d.slice(0, 4), 10);
    const n6 = parseInt(d.slice(0, 6), 10);
    if (n2 === 34 || n2 === 37)
        return { name: "Amex", icon: "AMEX" };
    if (d[0] === "4")
        return { name: "Visa", icon: "VISA" };
    if ((n2 >= 51 && n2 <= 55) || (n4 >= 2221 && n4 <= 2720))
        return { name: "Mastercard", icon: "MC" };
    if (n4 === 6011 || n2 === 65 || (n2 >= 64 && n2 <= 64) || (n6 >= 622126 && n6 <= 622925))
        return { name: "Discover", icon: "DISC" };
    if (n2 === 60 || n2 === 65 || n2 === 81 || n2 === 82 || d.startsWith("508"))
        return { name: "RuPay", icon: "RUPAY" };
    if (n2 === 36 || n2 === 38 || (parseInt(d.slice(0, 3), 10) >= 300 && parseInt(d.slice(0, 3), 10) <= 305))
        return { name: "Diners Club", icon: "DC" };
    return null;
}
function CardInput({ field, value, onChange, onKeyDown, lang, }) {
    const { t } = (0, context_1.useTypeformWeb)();
    const cardInputRef = (0, react_1.useRef)(null);
    const cardCursorRef = (0, react_1.useRef)(0);
    (0, react_1.useEffect)(() => {
        if (cardInputRef.current) {
            cardInputRef.current.setSelectionRange(cardCursorRef.current, cardCursorRef.current);
        }
    });
    (0, react_1.useEffect)(() => {
        if (cardInputRef.current) {
            cardInputRef.current.focus();
        }
    }, []);
    const handleCardChange = (0, react_1.useCallback)((e) => {
        const cursor = e.target.selectionStart ?? e.target.value.length;
        const result = formatCardNumber(e.target.value, cursor);
        cardCursorRef.current = result.cursor;
        onChange(result.formatted);
    }, [onChange]);
    const cardDigits = (value ?? "").replace(/\s/g, "");
    const cardNetwork = detectCardNetwork(cardDigits);
    const cardSegments = [
        cardDigits.slice(0, 4),
        cardDigits.slice(4, 8),
        cardDigits.slice(8, 12),
        cardDigits.slice(12, 16),
    ];
    const enterCardNumberLabel = t?.typeform?.enterCardNumber || "Enter Card Number";
    return ((0, jsx_runtime_1.jsxs)("div", { className: "relative w-full max-w-lg mx-auto space-y-5", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-center gap-2 sm:gap-3", "aria-hidden": "true", children: [cardSegments.map((seg, i) => ((0, jsx_runtime_1.jsx)("div", { className: `
              flex items-center justify-center w-[72px] sm:w-[88px] h-12 sm:h-14
              rounded-xl border font-mono text-lg sm:text-xl tracking-[0.2em]
              transition-all duration-300 select-none
              ${seg.length > 0
                            ? seg.length === 4
                                ? "border-primary/40 bg-primary/[0.06] text-primary-light shadow-[0_0_12px_rgba(var(--primary-rgb),0.08)]"
                                : "border-primary/20 bg-theme-primary/[0.02] text-theme-primary/80"
                            : "border-theme-primary/[0.06] bg-theme-primary/[0.01] text-theme-primary/15"}
            `, children: seg.length > 0
                            ? seg.padEnd(4, "\u2006")
                            : "····" }, i))), (0, jsx_runtime_1.jsx)("div", { className: `
            ml-1 flex items-center justify-center h-12 sm:h-14
            min-w-[48px] px-2 rounded-xl border font-sans text-[10px] sm:text-xs
            font-bold tracking-wider uppercase transition-all duration-500
            ${cardNetwork
                            ? "border-primary/30 bg-primary/[0.08] text-primary-light scale-100 opacity-100"
                            : "border-theme-primary/[0.04] bg-transparent text-theme-primary/10 scale-95 opacity-50"}
          `, children: cardNetwork ? cardNetwork.icon : ((0, jsx_runtime_1.jsxs)("svg", { width: "20", height: "20", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round", className: "opacity-40", children: [(0, jsx_runtime_1.jsx)("rect", { x: "1", y: "4", width: "22", height: "16", rx: "2", ry: "2" }), (0, jsx_runtime_1.jsx)("line", { x1: "1", y1: "10", x2: "23", y2: "10" })] })) })] }), (0, jsx_runtime_1.jsx)("div", { className: "relative", children: (0, jsx_runtime_1.jsx)("div", { className: "relative flex items-center border-b-2 border-theme-primary/10 focus-within:border-primary/60 transition-all duration-300", children: (0, jsx_runtime_1.jsx)("input", { ref: cardInputRef, type: "text", inputMode: "numeric", autoComplete: "cc-number", onKeyDown: onKeyDown, placeholder: (0, utils_1.getLocalizedText)(field.placeholder, lang) || enterCardNumberLabel, value: value ?? "", maxLength: 23, onChange: handleCardChange, className: "w-full bg-transparent text-theme-primary/90 focus:outline-none text-xl sm:text-2xl py-3 text-center tracking-[0.18em] font-mono transition-colors duration-300 placeholder:text-theme-primary/15 placeholder:tracking-normal placeholder:font-sans placeholder:text-base" }) }) }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-2", children: [(0, jsx_runtime_1.jsx)("div", { className: "flex gap-1 h-[3px] rounded-full overflow-hidden", children: [0, 1, 2, 3].map((i) => {
                            const segLen = cardSegments[i]?.length ?? 0;
                            const fill = Math.min(segLen / 4, 1);
                            return ((0, jsx_runtime_1.jsx)("div", { className: "flex-1 bg-theme-primary/[0.04] rounded-full overflow-hidden", children: (0, jsx_runtime_1.jsx)("div", { className: "h-full rounded-full transition-all duration-500 ease-out", style: {
                                        width: `${fill * 100}%`,
                                        background: fill === 1
                                            ? "linear-gradient(90deg, var(--primary), var(--primary-light))"
                                            : "rgba(var(--primary-rgb), 0.3)",
                                    } }) }, i));
                        }) }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between px-1", children: [(0, jsx_runtime_1.jsx)("span", { className: "font-sans text-[10px] text-theme-primary/25", children: cardNetwork ? cardNetwork.name : enterCardNumberLabel }), (0, jsx_runtime_1.jsxs)("span", { className: `font-sans text-[10px] transition-colors duration-300 ${cardDigits.length >= 13 ? "text-primary-light/60" : "text-theme-primary/25"}`, children: [cardDigits.length, " / 16"] })] })] })] }));
}
//# sourceMappingURL=CardInput.js.map