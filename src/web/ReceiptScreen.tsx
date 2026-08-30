"use client";

import React from "react";
import type { Locale, SuccessScreenConfig, DisplayConfig } from "../core/types";
import { getLocalizedText } from "../core/utils";
import { useTypeformWeb } from "./context";

export interface ReceiptScreenProps {
  config: SuccessScreenConfig;
  answers: Record<string, any>;
  resolveLabel: (key: string, value: any) => string;
  referenceId: string;
  onClose: () => void;
  lang: Locale;
}

function formatReceiptValue(
  value: any,
  display: DisplayConfig | undefined,
  answers: Record<string, any>,
  resolveLabel: (key: string, value: any) => string,
  key: string
): string {
  if (value === null || value === undefined) return "—";

  if (Array.isArray(value)) {
    if (value.length === 0) return "—";
    return value
      .map((f) => (typeof f === "object" && f !== null && "name" in f ? f.name : String(f)))
      .join(", ");
  }

  if (typeof value === "object" && value !== null && "name" in value) {
    return value.name;
  }

  if (display) {
    switch (display.format) {
      case "currency":
        return new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: display.currencyCode || "INR",
          minimumFractionDigits: 2,
        }).format(Number(value) || 0);
      case "rate":
        return `1 ${answers.currency || "—"} = ${(
          Number(value) || 0
        ).toFixed(4)} INR`;
      case "number":
        return Number(value).toLocaleString(undefined, {
          minimumFractionDigits: 2,
        });
      case "text":
        return resolveLabel(key, value);
    }
  }

  return resolveLabel(key, value);
}

export default function ReceiptScreen({
  config,
  answers,
  resolveLabel,
  referenceId,
  onClose,
  lang,
}: ReceiptScreenProps) {
  const { t } = useTypeformWeb();

  const refIdLabel = t?.typeform?.refId || "Reference ID";
  const receiptSummaryTitle = t?.typeform?.receiptSummaryTitle || "Application Summary";
  const doneAndCloseLabel = t?.typeform?.doneAndClose || "Done & Close";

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
        {getLocalizedText(config.subtitle, lang) && (
          <p className="font-sans text-xs text-theme-primary/50 mt-1">
            {getLocalizedText(config.subtitle, lang)}
            {referenceId && (
              <>
                {" "}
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

        {config.receiptFields.map((rf) => {
          const val = answers[rf.key];
          if (val === null || val === undefined || val === "") return null;

          return (
            <div
              key={rf.key}
              className="grid grid-cols-2 py-1.5 border-b border-primary-light/10"
            >
              <span className="text-theme-primary/50">{getLocalizedText(rf.label, lang)}</span>
              <span
                className="text-right text-theme-primary font-medium truncate max-w-[200px]"
                title={String(val)}
              >
                {formatReceiptValue(
                  val,
                  rf.display,
                  answers,
                  resolveLabel,
                  rf.key
                )}
              </span>
            </div>
          );
        })}

        {config.repeatableSegmentReceipts?.map((segReceipt) => {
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

                return (
                  <div
                    key={rf.key}
                    className="grid grid-cols-2 py-1.5 border-b border-primary-light/10"
                  >
                    <span className="text-theme-primary/50">{getLocalizedText(rf.label, lang)}</span>
                    <span
                      className="text-right text-theme-primary font-medium truncate max-w-[200px]"
                      title={String(val)}
                    >
                      {formatReceiptValue(
                        val,
                        rf.display,
                        iterData,
                        resolveLabel,
                        rf.key
                      )}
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
