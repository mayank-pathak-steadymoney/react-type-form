"use client";

import { useState, useEffect, useMemo } from "react";

export function useKeyboardOffset(activeModule: string | null) {
  const [keyboardOffset, setKeyboardOffset] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined" || !window.visualViewport) return;

    const handleViewportChange = () => {
      const vv = window.visualViewport;
      if (!vv) return;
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

  const footerStyle = useMemo(() => {
    if (typeof window === "undefined") return undefined;
    const isMobile = window.innerWidth < 768;
    return isMobile ? { bottom: `${keyboardOffset}px` } : undefined;
  }, [keyboardOffset]);

  return { keyboardOffset, footerStyle };
}
