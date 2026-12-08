"use client";

import React, { ReactNode } from "react";
import { useTypeformWeb } from "./context";

export interface FormHeaderProps {
  progressPercent: number;
  onClose: () => void;
  logo?: ReactNode;
  title?: string;
  hideCloseButton?: boolean;
}

export default function FormHeader({
  progressPercent,
  onClose,
  logo,
  title,
  hideCloseButton = false,
}: FormHeaderProps) {
  const { t } = useTypeformWeb();

  const escText = t.pressEscToExit;
  const escParts = escText.includes("Esc") ? escText.split("Esc") : [escText, ""];

  return (
    <header className="relative shrink-0 flex items-center justify-between px-6 py-4 md:px-10 border-b border-primary-light/10 bg-background/90 backdrop-blur-md z-40 select-none">
      {/* Translucent progress fill */}
      <div
        className="absolute inset-y-0 left-0 bg-gradient-to-r from-primary/10 to-primary-light/5 transition-all duration-300 ease-out -z-10"
        style={{ width: `${progressPercent}%` }}
      />
      {/* 3px glowing progress bar */}
      <div
        className="absolute bottom-0 left-0 h-[3px] bg-gradient-to-r from-primary to-primary-light transition-all duration-300 ease-out z-50"
        style={{ width: `${progressPercent}%` }}
      />

      {logo ? (
        logo
      ) : (
        <div className="font-serif text-lg font-bold tracking-tight text-theme-primary">
          {title ?? t.formTitle}
        </div>
      )}

      {!hideCloseButton && (
        <div className="flex items-center gap-4">
          <span className="hidden sm:inline font-sans text-xs text-theme-primary/50">
            {escParts[0]}
            <kbd className="bg-theme-primary/10 px-1.5 py-0.5 rounded text-theme-primary/80">
              Esc
            </kbd>
            {escParts[1]}
          </span>
          <button
            onClick={onClose}
            type="button"
            aria-label="Close form"
            className="h-10 w-10 flex items-center justify-center rounded-full bg-theme-primary/[0.04] border border-theme-primary/5 text-theme-primary/60 hover:text-theme-primary hover:border-theme-primary/20 transition-all duration-300"
          >
            ✕
          </button>
        </div>
      )}
    </header>
  );
}
