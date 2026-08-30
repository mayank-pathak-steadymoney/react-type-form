"use strict";
"use client";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = TextInput;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const utils_1 = require("../../core/utils");
function TextInput({ field, value, onChange, onKeyDown, lang, }) {
    const inputRef = (0, react_1.useRef)(null);
    (0, react_1.useEffect)(() => {
        if (inputRef.current) {
            inputRef.current.focus();
        }
    }, []);
    return ((0, jsx_runtime_1.jsx)("input", { ref: inputRef, type: "text", onKeyDown: onKeyDown, placeholder: (0, utils_1.getLocalizedText)(field.placeholder, lang), value: value ?? "", onChange: (e) => {
            let val = e.target.value;
            if (field.autoCapitalize === "characters") {
                val = val.toUpperCase();
            }
            onChange(val);
        }, autoCapitalize: field.autoCapitalize, maxLength: field.validation?.maxLength || undefined, minLength: field.validation?.minLength || undefined, className: "w-full bg-transparent border-b-2 border-theme-primary/20 text-theme-primary focus:border-primary focus:outline-none text-2xl md:text-4xl py-2 px-2 text-center tracking-wide font-sans max-w-md transition-colors duration-300" }));
}
//# sourceMappingURL=TextInput.js.map