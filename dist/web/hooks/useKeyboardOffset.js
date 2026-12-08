"use strict";
"use client";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useKeyboardOffset = useKeyboardOffset;
const react_1 = require("react");
function useKeyboardOffset(activeModule) {
    const [viewport, setViewport] = (0, react_1.useState)(null);
    (0, react_1.useEffect)(() => {
        if (typeof window === "undefined" || !window.visualViewport)
            return;
        const vv = window.visualViewport;
        const handleViewportChange = () => {
            if (window.innerWidth >= 768) {
                setViewport(null);
                return;
            }
            setViewport({
                height: vv.height,
                offsetTop: vv.offsetTop,
                keyboardOffset: Math.max(0, window.innerHeight - vv.height - vv.offsetTop),
            });
        };
        vv.addEventListener("resize", handleViewportChange);
        vv.addEventListener("scroll", handleViewportChange);
        window.addEventListener("resize", handleViewportChange);
        handleViewportChange();
        return () => {
            vv.removeEventListener("resize", handleViewportChange);
            vv.removeEventListener("scroll", handleViewportChange);
            window.removeEventListener("resize", handleViewportChange);
        };
    }, [activeModule]);
    const viewportStyle = (0, react_1.useMemo)(() => {
        if (!viewport)
            return undefined;
        return {
            position: "absolute",
            top: `${viewport.offsetTop}px`,
            left: 0,
            right: 0,
            height: `${viewport.height}px`,
        };
    }, [viewport]);
    return {
        keyboardOffset: viewport?.keyboardOffset ?? 0,
        footerStyle: undefined,
        viewportStyle,
    };
}
//# sourceMappingURL=useKeyboardOffset.js.map