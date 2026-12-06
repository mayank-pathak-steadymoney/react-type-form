"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TypeformNativeContext = void 0;
exports.useTypeformNative = useTypeformNative;
const react_1 = require("react");
exports.TypeformNativeContext = (0, react_1.createContext)(null);
function useTypeformNative() {
    const ctx = (0, react_1.useContext)(exports.TypeformNativeContext);
    if (!ctx) {
        throw new Error("useTypeformNative must be used within a TypeformNativeContext.Provider.");
    }
    return ctx;
}
//# sourceMappingURL=context.js.map