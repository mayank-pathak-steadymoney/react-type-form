"use client";

import React from "react";
import type { FieldConfig, DisplayConfig, Locale } from "../../core/types";
import { getLocalizedText } from "../../core/utils";

export interface ReadonlyInputProps {
  field: FieldConfig;
  value: any;
  answers: Record<string, any>;
  lang: Locale;
}

function formatCurrencyValue(
  num: number,
  currencyCode: string = "INR"
): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: currencyCode,
    minimumFractionDigits: 2,
  }).format(num);
}

function formatReadonlyValue(
  value: any,
  display?: DisplayConfig,
  answers?: Record<string, any>
): string {
  if (value === null || value === undefined) return "—";
  if (!display) return String(value);

  switch (display.format) {
    case "currency":
      return formatCurrencyValue(
        Number(value) || 0,
        display.currencyCode || "INR"
      );
    case "rate":
      return `1 ${answers?.currency || "—"} = ${(Number(value) || 0).toFixed(
        2
      )} INR`;
    case "number":
      return Number(value).toLocaleString();
    case "text":
    default:
      return String(value);
  }
}

export default function ReadonlyInput({
  field,
  value,
  answers,
  lang,
}: ReadonlyInputProps) {
  return (
    <div className="flex flex-col items-center justify-center p-8 bg-theme-primary/[0.03] rounded-3xl border border-primary/20 animate-pulse-primary max-w-md w-full">
      <span className="font-sans text-3xl md:text-5xl text-primary-light font-medium tracking-tight">
        {formatReadonlyValue(value, field.display, answers)}
      </span>
      {field.hint && (
        <span className="font-sans text-xs text-theme-primary/40 mt-3">
          {getLocalizedText(field.hint, lang)}
        </span>
      )}
    </div>
  );
}
