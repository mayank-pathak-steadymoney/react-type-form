"use strict";
"use client";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = SubmittingScreen;
const jsx_runtime_1 = require("react/jsx-runtime");
function SubmittingScreen({ title, description }) {
    return ((0, jsx_runtime_1.jsxs)("div", { className: "flex flex-col items-center text-center space-y-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "relative h-16 w-16 flex items-center justify-center", children: [(0, jsx_runtime_1.jsx)("div", { className: "absolute inset-0 rounded-full border-2 border-primary/20 border-t-primary animate-spin" }), (0, jsx_runtime_1.jsx)("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2.5", className: "h-6 w-6 text-primary animate-pulse", children: (0, jsx_runtime_1.jsx)("path", { strokeLinecap: "round", strokeLinejoin: "round", d: "M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" }) })] }), (0, jsx_runtime_1.jsx)("h3", { className: "font-serif text-2xl font-medium text-theme-primary tracking-wide", children: title }), (0, jsx_runtime_1.jsx)("p", { className: "font-sans text-sm text-theme-primary/55 max-w-xs", children: description })] }));
}
//# sourceMappingURL=SubmittingScreen.js.map