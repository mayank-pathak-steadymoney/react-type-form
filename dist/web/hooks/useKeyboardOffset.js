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
                setViewport((prev) => (prev === null ? prev : null));
                return;
            }
            const nextHeight = vv.height;
            const nextOffsetTop = vv.offsetTop;
            const nextKeyboardOffset = Math.max(0, window.innerHeight - nextHeight - nextOffsetTop);
            setViewport((prev) => {
                if (prev &&
                    prev.height === nextHeight &&
                    prev.offsetTop === nextOffsetTop &&
                    prev.keyboardOffset === nextKeyboardOffset) {
                    return prev;
                }
                return {
                    height: nextHeight,
                    offsetTop: nextOffsetTop,
                    keyboardOffset: nextKeyboardOffset,
                };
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