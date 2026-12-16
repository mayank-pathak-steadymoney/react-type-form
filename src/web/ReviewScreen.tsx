"use client";

import React, { useMemo } from "react";
import type { ModuleConfig, FieldConfig, Locale } from "../core/types";
import { parseIteratedKey } from "../core/visibility";
import { getLocalizedText, formatDisplayValue } from "../core/utils";
import { useTypeformWeb } from "./context";

export interface ReviewScreenProps {
  moduleConfig: ModuleConfig;
  activeSteps: string[];
  answers: Record<string, any>;
  resolveLabel: (key: string, value: any) => string;
  onEditField: (stepKey: string) => void;
  onSubmit: () => void;
  onClose: () => void;
  lang: Locale;
  error?: string | null;
  isSubmitting?: boolean;
}

interface ReviewItem {
  stepKey: string;
  baseKey: string;
  field: FieldConfig;
  value: any;
  displayValue: string;
  isEditable: boolean;
  iteration: number;
}

interface ReviewGroup {
  type: "flat" | "repeatable";
  title?: string;
  items: ReviewItem[];
}

export function formatReviewValue(
  value: any,
  field: FieldConfig | undefined,
  answers: Record<string, any>,
  resolveLabel: (key: string, value: any) => string,
  key: string,
  lang: Locale
): string {
  return formatDisplayValue(
    value,
    field?.display,
    lang,
    answers,
    resolveLabel,
    key,
    field?.type,
    { currencyFractionDigits: 0, rateDecimals: 4, numberFractionDigits: 0 }
  );
}

export default function ReviewScreen({
  moduleConfig,
  activeSteps,
  answers,
  resolveLabel,
  onEditField,
  onSubmit,
  onClose,
  lang,
  error,
  isSubmitting = false,
}: ReviewScreenProps) {
  const { t } = useTypeformWeb();

  const groups = useMemo<ReviewGroup[]>(() => {
    const resultGroups: ReviewGroup[] = [];
    let currentGroup: ReviewGroup | null = null;

    activeSteps.forEach((stepKey) => {
      const { baseKey, iteration } = parseIteratedKey(stepKey);
      const field = moduleConfig.fields[baseKey];
      if (!field) return;

      const value = answers[stepKey];
      const displayValue = formatReviewValue(value, field, answers, resolveLabel, stepKey, lang);
      const isEditable = field.type !== "readonly" && !field.calculation;

      let segmentKey: string | null = null;
      let segmentLabel = "";

      if (moduleConfig.repeatableSegments) {
        for (const [key, seg] of Object.entries(moduleConfig.repeatableSegments)) {
          if (
            seg.gateField === baseKey ||
            seg.loopGateField === baseKey ||
            seg.steps.includes(baseKey)
          ) {
            segmentKey = key;
            const receiptConfig = moduleConfig.submission?.successScreen?.repeatableSegmentReceipts?.find(
              (r) => r.segmentKey === key
            );
            segmentLabel = receiptConfig?.iterationLabel
              ? getLocalizedText(receiptConfig.iterationLabel, lang)
              : key.replace(/([A-Z])/g, " $1").trim();
            break;
          }
        }
      }

      const item: ReviewItem = {
        stepKey,
        baseKey,
        field,
        value,
        displayValue,
        isEditable,
        iteration,
      };

      if (segmentKey) {
        const groupTitle = `${segmentLabel} #${iteration + 1}`;
        if (
          currentGroup &&
          currentGroup.type === "repeatable" &&
          currentGroup.title === groupTitle
        ) {
          currentGroup.items.push(item);
        } else {
          currentGroup = {
            type: "repeatable",
            title: groupTitle,
            items: [item],
          };
          resultGroups.push(currentGroup);
        }
      } else {
        if (currentGroup && currentGroup.type === "flat") {
          currentGroup.items.push(item);
        } else {
          currentGroup = {
            type: "flat",
            items: [item],
          };
          resultGroups.push(currentGroup);
        }
      }
    });

    return resultGroups;
  }, [activeSteps, moduleConfig, answers, resolveLabel, lang]);

  const reviewTitle = t.reviewYourDetails;
  const reviewSubtitle = t.reviewSubtitle;
  const editLabel = t.edit;
  const cancelAndExitLabel = t.cancelAndExit;
  const confirmAndSubmitLabel = t.confirmAndSubmit;

  return (
    <div className="animate-slide-up-fade w-full max-w-[640px] mx-auto space-y-6 md:space-y-8 select-none">
      <div className="text-center space-y-2">
        <h3 className="font-serif text-2xl sm:text-3xl font-medium text-primary-light tracking-wide">
          {reviewTitle}
        </h3>
        <p className="font-sans text-xs sm:text-sm text-theme-primary/55">
          {reviewSubtitle}
        </p>
      </div>

      <div className="space-y-6 max-h-[50vh] overflow-y-auto pr-1 custom-scrollbar">
        {groups.map((group, gIdx) => (
          <div key={gIdx} className="space-y-2">
            {group.type === "repeatable" && group.title && (
              <h4 className="font-sans text-[10px] uppercase tracking-widest text-primary/60 font-bold px-1 pt-2">
                {group.title}
              </h4>
            )}

            <div className="bg-background border border-theme-primary/[0.04] rounded-xl overflow-hidden divide-y divide-white/[0.04] shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
              {group.items.map((item) => (
                <div
                  key={item.stepKey}
                  role={item.isEditable ? "button" : undefined}
                  tabIndex={item.isEditable ? 0 : undefined}
                  onClick={() => item.isEditable && onEditField(item.stepKey)}
                  onKeyDown={(e) => {
                    if (item.isEditable && (e.key === "Enter" || e.key === " ")) {
                      e.preventDefault();
                      onEditField(item.stepKey);
                    }
                  }}
                  className={`p-3.5 sm:p-4 flex items-center justify-between transition-all duration-200 group/item ${
                    item.isEditable
                      ? "cursor-pointer hover:bg-theme-primary/[0.02]"
                      : "bg-primary-light/[0.1] opacity-75"
                  }`}
                >
                  <div className="space-y-1.5 flex-1 min-w-0 pr-4">
                    <div className="font-sans text-[10px] font-semibold text-theme-primary/40 uppercase tracking-wide">
                      {getLocalizedText(item.field.label, lang)}
                    </div>
                    <div className="font-sans text-xs sm:text-sm font-medium text-theme-primary break-words">
                      {item.displayValue}
                    </div>
                  </div>

                  {item.isEditable && (
                    <div className="flex items-center gap-1.5 text-primary/80 group-hover/item:text-primary opacity-40 group-hover/item:opacity-100 transition-all duration-200">
                      <span className="hidden sm:inline font-sans text-xs font-semibold">{editLabel}</span>
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        className="h-3.5 w-3.5"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125"
                        />
                      </svg>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 font-sans text-xs sm:text-sm text-red-500">
          {error}
        </div>
      )}

      <div className="flex flex-col sm:flex-row-reverse items-stretch sm:items-center gap-3 pt-4 border-t border-primary-light/10">
        <button
          onClick={onSubmit}
          disabled={isSubmitting}
          type="button"
          className="w-full sm:flex-1 min-h-11 py-2.5 px-6 rounded-xl bg-gradient-to-r from-primary to-primary-light text-background font-sans font-bold text-xs sm:text-sm flex items-center justify-center shadow-[0_0_15px_rgba(var(--primary-rgb),0.15)] hover:shadow-[0_0_25px_rgba(var(--primary-rgb),0.35)] transition-all duration-300 hover:scale-[1.01] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
        >
          {confirmAndSubmitLabel}
        </button>
        <button
          onClick={onClose}
          type="button"
          className="w-full sm:w-auto min-h-11 py-2.5 px-5 rounded-xl bg-theme-primary/5 border border-theme-primary/15 text-theme-primary/70 hover:text-theme-primary hover:border-theme-primary/25 flex items-center justify-center transition-all duration-300 font-sans text-xs sm:text-sm font-medium cursor-pointer"
        >
          {cancelAndExitLabel}
        </button>
      </div>
    </div>
  );
}
