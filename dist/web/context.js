"use strict";
"use client";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TypeformWebContext = void 0;
exports.useTypeformWeb = useTypeformWeb;
const react_1 = require("react");
exports.TypeformWebContext = (0, react_1.createContext)({
    lang: "en",
});
function useTypeformWeb() {
    const ctx = (0, react_1.useContext)(exports.TypeformWebContext);
    return {
        ...ctx,
        t: ctx.translations || ctx.t,
    };
}
//# sourceMappingURL=context.js.map