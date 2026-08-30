"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TypeformNativeContext = void 0;
exports.useTypeformNative = useTypeformNative;
const react_1 = require("react");
const theme_1 = require("./theme");
exports.TypeformNativeContext = (0, react_1.createContext)({
    lang: "en",
    theme: theme_1.DEFAULT_TYPEFORM_THEME,
});
function useTypeformNative() {
    return (0, react_1.useContext)(exports.TypeformNativeContext);
}
//# sourceMappingURL=context.js.map