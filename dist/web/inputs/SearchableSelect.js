"use strict";
"use client";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = SearchableSelect;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const utils_1 = require("../../core/utils");
const context_1 = require("../context");
function SearchableSelect({ options, value, onChange, placeholder, autoFocus, lang, }) {
    const { t } = (0, context_1.useTypeformWeb)();
    const [search, setSearch] = (0, react_1.useState)("");
    const [isOpen, setIsOpen] = (0, react_1.useState)(false);
    const [highlightedIndex, setHighlightedIndex] = (0, react_1.useState)(0);
    const inputRef = (0, react_1.useRef)(null);
    const listRef = (0, react_1.useRef)(null);
    const selectedLabel = (0, react_1.useMemo)(() => {
        const option = options.find((o) => o.value === value);
        return option ? (0, utils_1.getLocalizedText)(option.label, lang) : "";
    }, [options, value, lang]);
    const filteredOptions = (0, react_1.useMemo)(() => {
        return options.filter((opt) => (0, utils_1.getLocalizedText)(opt.label, lang).toLowerCase().includes(search.toLowerCase()));
    }, [options, search, lang]);
    (0, react_1.useEffect)(() => {
        if (autoFocus && inputRef.current) {
            inputRef.current.focus();
        }
    }, [autoFocus]);
    (0, react_1.useEffect)(() => {
        setHighlightedIndex(0);
    }, [search]);
    const handleKeyDown = (e) => {
        if (e.key === "ArrowDown") {
            e.preventDefault();
            setIsOpen(true);
            setHighlightedIndex((prev) => prev < filteredOptions.length - 1 ? prev + 1 : prev);
        }
        else if (e.key === "ArrowUp") {
            e.preventDefault();
            setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : 0));
        }
        else if (e.key === "Enter") {
            if (isOpen && filteredOptions[highlightedIndex]) {
                e.preventDefault();
                e.stopPropagation();
                onChange(filteredOptions[highlightedIndex].value);
                setSearch("");
                setIsOpen(false);
            }
        }
        else if (e.key === "Escape") {
            setIsOpen(false);
        }
    };
    (0, react_1.useEffect)(() => {
        if (listRef.current && isOpen) {
            const activeEl = listRef.current.children[highlightedIndex];
            if (activeEl) {
                const list = listRef.current;
                const activeTop = activeEl.offsetTop;
                const activeHeight = activeEl.offsetHeight;
                const listHeight = list.clientHeight;
                const listScroll = list.scrollTop;
                if (activeTop < listScroll) {
                    list.scrollTop = activeTop;
                }
                else if (activeTop + activeHeight > listScroll + listHeight) {
                    list.scrollTop = activeTop + activeHeight - listHeight;
                }
            }
        }
    }, [highlightedIndex, isOpen]);
    const typeToSearchLabel = t.typeToSearch;
    return ((0, jsx_runtime_1.jsxs)("div", { className: "relative w-full max-w-lg mx-auto text-left", children: [(0, jsx_runtime_1.jsxs)("div", { className: "relative", children: [(0, jsx_runtime_1.jsx)("input", { ref: inputRef, type: "text", role: "combobox", "aria-expanded": isOpen, "aria-autocomplete": "list", className: "w-full bg-transparent border-b-2 border-theme-primary/20 text-theme-primary focus:border-primary focus:outline-none text-2xl md:text-3xl py-2 px-2 text-center tracking-wide font-sans placeholder-primary/30", placeholder: placeholder || typeToSearchLabel, value: isOpen ? search : selectedLabel || search, onFocus: () => {
                            setIsOpen(true);
                            setSearch("");
                        }, onBlur: () => {
                            setTimeout(() => setIsOpen(false), 200);
                        }, onChange: (e) => {
                            setSearch(e.target.value);
                            setIsOpen(true);
                        }, onKeyDown: handleKeyDown }), (0, jsx_runtime_1.jsx)("span", { className: "absolute right-2 top-3 text-primary-light pointer-events-none opacity-60", children: "\u25BC" })] }), isOpen && filteredOptions.length > 0 && ((0, jsx_runtime_1.jsx)("div", { ref: listRef, role: "listbox", className: "absolute z-50 left-0 right-0 mt-2 max-h-48 md:max-h-60 overflow-y-auto bg-theme-primary/[0.04] border border-primary/30 rounded-xl shadow-2xl backdrop-blur-lg", style: { scrollbarWidth: "thin" }, children: filteredOptions.map((opt, idx) => ((0, jsx_runtime_1.jsx)("div", { role: "option", "aria-selected": opt.value === value, className: `px-6 py-3 cursor-pointer text-base md:text-lg transition-colors duration-200 font-sans ${idx === highlightedIndex
                        ? "bg-primary/20 text-primary-light font-medium"
                        : "text-theme-primary/80 hover:bg-theme-primary/5"}`, onMouseDown: (e) => {
                        e.preventDefault();
                        onChange(opt.value);
                        setSearch("");
                        setIsOpen(false);
                    }, children: (0, utils_1.getLocalizedText)(opt.label, lang) }, String(opt.value)))) }))] }));
}
//# sourceMappingURL=SearchableSelect.js.map