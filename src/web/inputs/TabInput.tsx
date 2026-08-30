"use client";

import React from "react";
import type { FieldConfig, OptionConfig, Locale } from "../../core/types";
import { getLocalizedText } from "../../core/utils";

export interface TabInputProps {
  field: FieldConfig;
  value: any;
  resolvedOptions: OptionConfig[];
  onChange: (value: any) => void;
  lang: Locale;
}

export default function TabInput({
  field,
  value,
  resolvedOptions,
  onChange,
  lang,
}: TabInputProps) {
  return (
    <div
      className={`grid gap-4 w-full max-w-lg ${
        resolvedOptions.length <= 2 ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-3"
      }`}
    >
      {resolvedOptions.map((opt) => (
        <button
          key={String(opt.value)}
          type="button"
          onClick={() => onChange(opt.value)}
          className={`p-6 rounded-2xl border transition-all duration-300 font-sans text-base md:text-lg text-center flex flex-col justify-center items-center gap-2 outline-none ${
            value === opt.value
              ? "border-primary bg-primary/15 text-primary-light shadow-[0_0_20px_rgba(var(--primary-rgb),0.2)]"
              : "border-theme-primary/10 bg-theme-primary/[0.03] text-theme-primary/70 hover:border-theme-primary/20 hover:text-theme-primary"
          }`}
        >
          <span className="font-semibold">{getLocalizedText(opt.label, lang)}</span>
          {getLocalizedText(opt.data?.subtitle, lang) && (
            <span className="text-[10px] text-theme-primary/40 font-normal">
              {getLocalizedText(opt.data.subtitle, lang)}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
