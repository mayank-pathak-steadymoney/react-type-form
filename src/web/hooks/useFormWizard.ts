"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  useFormWizardCore,
  type UseFormWizardCoreArgs,
} from "../../core/useFormWizardCore";

export type UseFormWizardArgs = UseFormWizardCoreArgs;

export function useFormWizard(args: UseFormWizardArgs) {
  const core = useFormWizardCore(args);

  const [displayedTotal, setDisplayedTotal] = useState(0);
  const [isWiggling, setIsWiggling] = useState(false);
  const prevTotalRef = useRef(0);

  // Step Wiggle Counter
  useEffect(() => {
    const total = core.activeSteps.length;
    if (total === 0) {
      prevTotalRef.current = 0;
      setDisplayedTotal(0);
      return;
    }

    if (prevTotalRef.current === 0) {
      prevTotalRef.current = total;
      setDisplayedTotal(total);
      return;
    }

    if (total !== prevTotalRef.current) {
      prevTotalRef.current = total;
      setIsWiggling(true);

      const updateTimeout = setTimeout(() => {
        setDisplayedTotal(total);
      }, 150);

      const resetTimeout = setTimeout(() => {
        setIsWiggling(false);
      }, 500);

      return () => {
        clearTimeout(updateTimeout);
        clearTimeout(resetTimeout);
      };
    }
  }, [core.activeSteps.length]);

  const {
    currentField,
    isEditingFromReview,
    handleNext,
    handleSaveAndReturn,
  } = core;

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter") {
        if (currentField?.type === "dropdown") return;
        e.preventDefault();
        if (isEditingFromReview) {
          handleSaveAndReturn();
        } else {
          handleNext();
        }
      }
    },
    [currentField, handleNext, handleSaveAndReturn, isEditingFromReview]
  );

  return {
    ...core,
    displayedTotal,
    isWiggling,
    handleKeyDown,
  };
}
