"use strict";
"use client";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useKeyboardOffset = useKeyboardOffset;
const react_1 = require("react");
function useKeyboardOffset(activeModule) {
    const [keyboardOffset, setKeyboardOffset] = (0, react_1.useState)(0);
    (0, react_1.useEffect)(() => {
        if (typeof window === "undefined" || !window.visualViewport)
            return;
        const handleViewportChange = () => {
            const vv = window.visualViewport;
            if (!vv)
                return;
            const offset = window.innerHeight - vv.height - vv.offsetTop;
            setKeyboardOffset(Math.max(0, offset));
        };
        const vv = window.visualViewport;
        vv.addEventListener("resize", handleViewportChange);
        vv.addEventListener("scroll", handleViewportChange);
        handleViewportChange();
        return () => {
            vv.removeEventListener("resize", handleViewportChange);
            vv.removeEventListener("scroll", handleViewportChange);
        };
    }, [activeModule]);
    const footerStyle = (0, react_1.useMemo)(() => {
        if (typeof window === "undefined")
            return undefined;
        const isMobile = window.innerWidth < 768;
        return isMobile ? { bottom: `${keyboardOffset}px` } : undefined;
    }, [keyboardOffset]);
    return { keyboardOffset, footerStyle };
}
//# sourceMappingURL=useKeyboardOffset.js.map