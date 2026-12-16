"use strict";
"use client";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = TextInput;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const utils_1 = require("../../core/utils");
function TextInput({ field, value, onChange, onKeyDown, lang, }) {
    const inputRef = (0, react_1.useRef)(null);
    const pendingCursorRef = (0, react_1.useRef)(null);
    const isCharactersUpper = field.autoCapitalize === "characters";
    const displayValue = isCharactersUpper && typeof value === "string" ? value.toUpperCase() : (value ?? "");
    (0, react_1.useEffect)(() => {
        if (inputRef.current) {
            inputRef.current.focus();
        }
    }, []);
    (0, react_1.useLayoutEffect)(() => {
        const pending = pendingCursorRef.current;
        if (!pending)
            return;
        pendingCursorRef.current = null;
        if (inputRef.current && document.activeElement === inputRef.current) {
            inputRef.current.setSelectionRange(pending.start, pending.end);
        }
    }, [displayValue]);
    return ((0, jsx_runtime_1.jsx)("input", { ref: inputRef, type: "text", onKeyDown: onKeyDown, placeholder: (0, utils_1.getLocalizedText)(field.placeholder, lang), value: displayValue, onChange: (e) => {
            const rawValue = e.target.value;
            const nextValue = isCharactersUpper ? rawValue.toUpperCase() : rawValue;
            const selStart = e.target.selectionStart;
            const selEnd = e.target.selectionEnd;
            if (isCharactersUpper &&
                nextValue !== rawValue &&
                selStart !== null &&
                selEnd !== null) {
                pendingCursorRef.current = { start: selStart, end: selEnd };
            }
            onChange(nextValue);
        }, autoCapitalize: field.autoCapitalize, autoCorrect: isCharactersUpper ? "off" : undefined, spellCheck: isCharactersUpper ? false : undefined, maxLength: field.validation?.maxLength || undefined, minLength: field.validation?.minLength || undefined, className: "w-full bg-transparent border-b-2 border-theme-primary/20 text-theme-primary focus:border-primary focus:outline-none text-2xl md:text-4xl py-2 px-2 text-center tracking-wide font-sans max-w-md transition-colors duration-300" }));
}
//# sourceMappingURL=TextInput.js.map