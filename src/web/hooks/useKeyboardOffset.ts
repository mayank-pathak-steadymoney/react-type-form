"use client";

import React, { useState, useEffect, useMemo } from "react";

interface MobileViewportMetrics {
  height: number;
  offsetTop: number;
  keyboardOffset: number;
}

export function useKeyboardOffset(activeModule: string | null) {
  const [viewport, setViewport] = useState<MobileViewportMetrics | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !window.visualViewport) return;

    const vv = window.visualViewport;
    const handleViewportChange = () => {
      if (window.innerWidth >= 768) {
        setViewport((prev) => (prev === null ? prev : null));
        return;
      }
      const nextHeight = vv.height;
      const nextOffsetTop = vv.offsetTop;
      const nextKeyboardOffset = Math.max(
        0,
        window.innerHeight - nextHeight - nextOffsetTop
      );
      setViewport((prev) => {
        if (
          prev &&
          prev.height === nextHeight &&
          prev.offsetTop === nextOffsetTop &&
          prev.keyboardOffset === nextKeyboardOffset
        ) {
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

  const viewportStyle = useMemo<React.CSSProperties | undefined>(() => {
    if (!viewport) return undefined;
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
    footerStyle: undefined as React.CSSProperties | undefined,
    viewportStyle,
  };
}
