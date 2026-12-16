"use client";

import React from "react";
import type { Locale, ModuleConfig, SuccessScreenConfig } from "../core/types";
import { getLocalizedText, formatDisplayValue } from "../core/utils";
import { resolveReceiptFields, parseIteratedKey } from "../core/visibility";
import { useTypeformWeb } from "./context";

export interface ReceiptScreenProps {
  config: SuccessScreenConfig;
  moduleConfig?: ModuleConfig | null;
  activeSteps?: string[];
  requestedFields?: string[];
  answers: Record<string, any>;
  resolveLabel: (key: string, value: any) => string;
  referenceId: string;
  onClose: () => void;
  lang: Locale;
}

export default function ReceiptScreen({
  config,
  moduleConfig,
  activeSteps,
  requestedFields,
  answers,
  resolveLabel,
  referenceId,
  onClose,
  lang,
}: ReceiptScreenProps) {
  const { t } = useTypeformWeb();

  const refIdLabel = t.refId;
  const receiptSummaryTitle = t.receiptSummaryTitle;
  const doneAndCloseLabel = t.doneAndClose;
  const isScopedSubmission = Boolean(requestedFields && requestedFields.length > 0);
  const receiptRows = resolveReceiptFields({
    configFields: config.receiptFields,
    requestedFields,
    activeSteps,
    moduleConfig,
  });

  return (
    <div className="animate-slide-up-fade flex flex-col items-center text-center max-w-lg mx-auto space-y-8">
      <div className="h-16 w-16 rounded-full bg-primary/20 border border-primary/50 flex items-center justify-center text-primary shadow-[0_0_24px_rgba(var(--primary-rgb),0.3)]">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          className="h-8 w-8"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4.5 12.75l6 6 9-13.5"
          />
        </svg>
      </div>

      <div>
        <h3 className="font-serif text-2xl sm:text-3xl font-medium text-theme-primary">
          {getLocalizedText(config.title, lang)}
        </h3>
        {(getLocalizedText(config.subtitle, lang) || referenceId) && (
          <p className="font-sans text-xs text-theme-primary/50 mt-1">
            {getLocalizedText(config.subtitle, lang)}
            {referenceId && (
              <>
                {getLocalizedText(config.subtitle, lang) ? " " : ""}
                {refIdLabel}:{" "}
                <span className="font-mono text-primary-light font-semibold">
                  {referenceId}
                </span>
              </>
            )}
          </p>
        )}
      </div>

      <div className="w-full bg-background border border-primary/25 rounded-2xl p-6 text-left space-y-4 font-sans text-sm shadow-[0_12px_40px_rgba(var(--text-primary-rgb),0.05)]">
        <h4 className="font-serif text-primary-light font-bold text-center border-b border-primary-light/10 pb-3 tracking-widest text-xs uppercase">
          {receiptSummaryTitle}
        </h4>

        {receiptRows.map((rf) => {
          const val = answers[rf.key];
          if (val === null || val === undefined || val === "") return null;
          const formattedVal = formatDisplayValue(
            val,
            rf.display,
            lang,
            answers,
            resolveLabel,
            rf.key,
            rf.fieldType,
            {
              currencyFractionDigits: 2,
              rateDecimals: 4,
              numberFractionDigits: 2,
            }
          );

          return (
            <div
              key={rf.key}
              className="grid grid-cols-2 py-1.5 border-b border-primary-light/10"
            >
              <span className="text-theme-primary/50">
                {getLocalizedText(rf.label, lang).replace(/:$/, "").trim()}
              </span>
              <span
                className="text-right text-theme-primary font-medium truncate max-w-[200px]"
                title={formattedVal}
              >
                {formattedVal}
              </span>
            </div>
          );
        })}

        {!isScopedSubmission && config.repeatableSegmentReceipts?.map((segReceipt) => {
          const iterations: Record<string, any>[] =
            answers[`__rs_${segReceipt.segmentKey}`] ?? [];
          if (iterations.length === 0) return null;

          return iterations.map((iterData, iterIdx) => (
            <div key={`${segReceipt.segmentKey}-${iterIdx}`} className="pt-3">
              <h5 className="font-sans text-[10px] uppercase tracking-widest text-primary/60 font-bold pb-2 border-b border-primary-light/10">
                {getLocalizedText(segReceipt.iterationLabel, lang)} #{iterIdx + 1}
              </h5>
              {segReceipt.fields.map((rf) => {
                const val = iterData[rf.key];
                if (val === null || val === undefined || val === "") return null;
                const { baseKey } = parseIteratedKey(rf.key);
                const fieldType = moduleConfig?.fields[baseKey]?.type;
                const mergedAnswers = { ...answers, ...iterData };
                const formattedVal = formatDisplayValue(
                  val,
                  rf.display,
                  lang,
                  mergedAnswers,
                  resolveLabel,
                  rf.key,
                  fieldType,
                  {
                    currencyFractionDigits: 2,
                    rateDecimals: 4,
                    numberFractionDigits: 2,
                  }
                );

                return (
                  <div
                    key={rf.key}
                    className="grid grid-cols-2 py-1.5 border-b border-primary-light/10"
                  >
                    <span className="text-theme-primary/50">
                      {getLocalizedText(rf.label, lang).replace(/:$/, "").trim()}
                    </span>
                    <span
                      className="text-right text-theme-primary font-medium truncate max-w-[200px]"
                      title={formattedVal}
                    >
                      {formattedVal}
                    </span>
                  </div>
                );
              })}
            </div>
          ));
        })}
      </div>

      {getLocalizedText(config.disclaimer, lang) && (
        <p className="font-sans text-[11px] text-theme-primary/40 leading-relaxed">
          {getLocalizedText(config.disclaimer, lang)}
        </p>
      )}

      <button
        type="button"
        onClick={onClose}
        className="w-full bg-gradient-to-r from-primary to-primary-light text-background font-sans font-bold py-3.5 px-6 rounded-xl shadow-[0_0_20px_rgba(var(--primary-rgb),0.25)] hover:shadow-[0_0_30px_rgba(var(--primary-rgb),0.45)] hover:scale-[1.01] active:scale-[0.99] transition-all duration-300"
      >
        {doneAndCloseLabel}
      </button>
    </div>
  );
}
