"use strict";
"use client";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TypeformWebContext = void 0;
exports.useTypeformWeb = useTypeformWeb;
const react_1 = require("react");
exports.TypeformWebContext = (0, react_1.createContext)(null);
function useTypeformWeb() {
    const ctx = (0, react_1.useContext)(exports.TypeformWebContext);
    if (!ctx) {
        throw new Error("useTypeformWeb must be used within a TypeformWebContext.Provider.");
    }
    return ctx;
}
//# sourceMappingURL=context.js.map