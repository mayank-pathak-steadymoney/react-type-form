"use client";

import React from "react";
import type { FieldConfig, OptionConfig, Locale } from "../../core/types";
import { getLocalizedText } from "../../core/utils";

export interface ChoiceInputProps {
  field: FieldConfig;
  value: any;
  resolvedOptions: OptionConfig[];
  onChange: (value: any) => void;
  onAutoAdvance: () => void;
  lang: Locale;
}

export default function ChoiceInput({
  field,
  value,
  resolvedOptions,
  onChange,
  onAutoAdvance,
  lang,
}: ChoiceInputProps) {
  return (
    <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
      {resolvedOptions.map((opt) => (
        <button
          key={String(opt.value)}
          type="button"
          onClick={() => {
            onChange(opt.value);
            if (field.autoAdvance !== false) {
              onAutoAdvance();
            }
          }}
          className={`p-5 rounded-2xl border transition-all duration-300 font-sans text-lg text-center outline-none ${
            value === opt.value
              ? "border-primary bg-primary/15 text-primary-light shadow-[0_0_20px_rgba(var(--primary-rgb),0.2)]"
              : "border-theme-primary/10 bg-theme-primary/[0.03] text-theme-primary/70 hover:border-theme-primary/20 hover:text-theme-primary"
          }`}
        >
          <span className="font-semibold">{getLocalizedText(opt.label, lang)}</span>
        </button>
      ))}
    </div>
  );
}
