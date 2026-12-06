"use client";

import React from "react";
import type { FieldConfig, Locale } from "../../core/types";
import { getLocalizedText, formatDisplayValue } from "../../core/utils";

export interface ReadonlyInputProps {
  field: FieldConfig;
  value: any;
  answers: Record<string, any>;
  lang: Locale;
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
        {formatDisplayValue(value, field.display, lang, answers, undefined, "", field.type, {
          currencyFractionDigits: 2,
          rateDecimals: 2,
        })}
      </span>
      {field.hint && (
        <span className="font-sans text-xs text-theme-primary/40 mt-3">
          {getLocalizedText(field.hint, lang)}
        </span>
      )}
    </div>
  );
}
