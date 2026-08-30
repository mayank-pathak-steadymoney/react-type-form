"use client";

import React from "react";
import { useTypeformWeb } from "./context";

export interface FormFooterProps {
  footerStyle?: React.CSSProperties;
  isEditingFromReview: boolean;
  currentStepIndex: number;
  displayedTotal: number;
  isWiggling: boolean;
  progressPercent: number;
  currentFieldType?: string;
  nonDeferredStepsLength: number;
  activeStepsLength: number;
  onBack: () => void;
  onCancelEdit: () => void;
  onUploadLater: () => void;
  onNext: () => void;
  onSaveAndReturn: () => void;
}

export default function FormFooter({
  footerStyle,
  isEditingFromReview,
  currentStepIndex,
  displayedTotal,
  isWiggling,
  progressPercent,
  currentFieldType,
  nonDeferredStepsLength,
  activeStepsLength,
  onBack,
  onCancelEdit,
  onUploadLater,
  onNext,
  onSaveAndReturn,
}: FormFooterProps) {
  const { t } = useTypeformWeb();

  const cancelLabel = t?.typeform?.cancel || "Cancel";
  const backLabel = t?.typeform?.back || "Back";
  const editingDetailLabel = t?.typeform?.editingDetail || "Editing Detail";
  const questionOfTemplate = t?.typeform?.questionOf || "Question {current} of {total}";
  const completeLabel = t?.typeform?.complete || "complete";
  const uploadLaterLabel = t?.typeform?.uploadLater || "Upload Later";
  const orPressLabel = t?.typeform?.orPress || "or press";
  const saveAndReturnLabel = t?.typeform?.saveAndReturn || "Save & Return";
  const reviewDetailsLabel = t?.typeform?.reviewDetails || "Review Details";
  const nextLabel = t?.typeform?.next || "Next";

  return (
    <footer
      style={footerStyle}
      className="fixed bottom-0 left-0 right-0 md:relative md:bottom-auto px-6 py-4 md:px-10 border-t border-primary-light/10 bg-background md:bg-background/90 backdrop-blur-md flex items-center justify-between z-40 select-none transition-all duration-100"
    >
      {/* ── Back / Cancel Button ───────────────────────────────────────── */}
      <div className="flex-1 flex justify-start">
        {isEditingFromReview ? (
          <button
            type="button"
            onClick={onCancelEdit}
            className="h-11 px-4 flex items-center gap-1 rounded-xl bg-theme-primary/5 border border-theme-primary/5 text-theme-primary/70 hover:text-theme-primary hover:border-theme-primary/10 transition-all duration-300 font-sans text-xs sm:text-sm font-medium"
          >
            ← {cancelLabel}
          </button>
        ) : (
          currentStepIndex > 0 && (
            <button
              type="button"
              onClick={onBack}
              className="h-11 px-4 flex items-center gap-1 rounded-xl bg-theme-primary/5 border border-theme-primary/5 text-theme-primary/70 hover:text-theme-primary hover:border-theme-primary/10 transition-all duration-300 font-sans text-xs sm:text-sm font-medium"
            >
              ← {backLabel}
            </button>
          )
        )}
      </div>

      {/* ── Step Counter ───────────────────────────────────────────────── */}
      <div className="text-center font-sans text-[10px] sm:text-xs tracking-wider uppercase font-bold select-none leading-tight py-1">
        {isEditingFromReview ? (
          <div className="text-primary-light">
            {editingDetailLabel}
          </div>
        ) : (
          <>
            <div className={`text-primary-light ${isWiggling ? "animate-zoom-wiggle" : ""}`}>
              {questionOfTemplate
                .replace("{current}", String(currentStepIndex + 1))
                .replace("{total}", String(displayedTotal))}
            </div>
            <div className="text-theme-primary/40 mt-0.5">
              {progressPercent}% {completeLabel}
            </div>
          </>
        )}
      </div>

      {/* ── Next / Save / Upload Later ─────────────────────────────────── */}
      <div className="flex-1 flex justify-end items-center gap-3">
        {currentFieldType === "upload" && currentStepIndex < nonDeferredStepsLength && (
          <button
            type="button"
            onClick={onUploadLater}
            className="h-11 px-4 rounded-xl border border-primary/30 bg-primary/5 text-primary-light hover:bg-primary/10 transition-all duration-300 font-sans text-xs sm:text-sm font-medium hover:scale-[1.02] active:scale-[0.98]"
          >
            {uploadLaterLabel}
          </button>
        )}

        <span className="hidden md:inline font-sans text-xs text-theme-primary/40">
          {orPressLabel}{" "}
          <kbd className="bg-theme-primary/10 px-1.5 py-0.5 rounded text-theme-primary/60">
            Enter ↵
          </kbd>
        </span>

        {isEditingFromReview ? (
          <button
            type="button"
            onClick={onSaveAndReturn}
            className="h-11 px-5 sm:px-6 rounded-xl bg-gradient-to-r from-primary to-primary-light text-background font-sans font-bold text-xs sm:text-sm shadow-[0_0_15px_rgba(var(--primary-rgb),0.15)] hover:shadow-[0_0_25px_rgba(var(--primary-rgb),0.35)] transition-all duration-300 flex items-center gap-1 hover:scale-[1.02]"
          >
            {saveAndReturnLabel}
          </button>
        ) : (
          <button
            type="button"
            onClick={onNext}
            className="h-11 px-5 sm:px-6 rounded-xl bg-gradient-to-r from-primary to-primary-light text-background font-sans font-bold text-xs sm:text-sm shadow-[0_0_15px_rgba(var(--primary-rgb),0.15)] hover:shadow-[0_0_25px_rgba(var(--primary-rgb),0.35)] transition-all duration-300 flex items-center gap-1 hover:scale-[1.02]"
          >
            {currentStepIndex === activeStepsLength - 1
              ? reviewDetailsLabel
              : `${nextLabel} →`}
          </button>
        )}
      </div>
    </footer>
  );
}
