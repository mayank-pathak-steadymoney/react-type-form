"use client";

import React, { useRef, useEffect } from "react";
import type { FieldConfig, Locale } from "../../core/types";
import { getLocalizedText } from "../../core/utils";
import { useTypeformWeb } from "../context";

export interface NumericInputProps {
  field: FieldConfig;
  value: any;
  answers: Record<string, any>;
  onChange: (value: any) => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  lang: Locale;
}

export default function NumericInput({
  field,
  value,
  answers,
  onChange,
  onKeyDown,
  lang,
}: NumericInputProps) {
  const { t } = useTypeformWeb();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const prefixRaw = field.display?.prefixField
    ? answers?.[field.display.prefixField]
    : field.display?.prefix
      ? getLocalizedText(field.display.prefix, lang)
      : field.display?.currencyCode;
  const prefixText =
    prefixRaw !== undefined && prefixRaw !== null && String(prefixRaw).trim() !== ""
      ? String(prefixRaw)
      : "";

  return (
    <div className="relative w-full max-w-xs mx-auto flex items-center border-b-2 border-theme-primary/20 focus-within:border-primary transition-colors duration-300">
      {prefixText && (
        <span className="text-xl md:text-2xl text-primary-light font-bold font-sans mr-2">
          {prefixText}
        </span>
      )}
      <input
        ref={inputRef}
        type="number"
        inputMode="decimal"
        step="any"
        onKeyDown={onKeyDown}
        placeholder={getLocalizedText(field.placeholder, lang) || t.numericPlaceholder}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-transparent text-theme-primary focus:outline-none text-3xl md:text-4xl py-2 text-center font-sans tracking-wide"
      />
    </div>
  );
}
