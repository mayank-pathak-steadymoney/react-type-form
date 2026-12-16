"use client";

import React, { useRef, useEffect, useLayoutEffect } from "react";
import type { FieldConfig, Locale } from "../../core/types";
import { getLocalizedText } from "../../core/utils";

export interface TextInputProps {
  field: FieldConfig;
  value: any;
  onChange: (value: any) => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  lang: Locale;
}

export default function TextInput({
  field,
  value,
  onChange,
  onKeyDown,
  lang,
}: TextInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const pendingCursorRef = useRef<{ start: number; end: number } | null>(null);
  const isCharactersUpper = field.autoCapitalize === "characters";
  const displayValue =
    isCharactersUpper && typeof value === "string" ? value.toUpperCase() : (value ?? "");

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  useLayoutEffect(() => {
    const pending = pendingCursorRef.current;
    if (!pending) return;
    pendingCursorRef.current = null;
    if (inputRef.current && document.activeElement === inputRef.current) {
      inputRef.current.setSelectionRange(pending.start, pending.end);
    }
  }, [displayValue]);

  return (
    <input
      ref={inputRef}
      type="text"
      onKeyDown={onKeyDown}
      placeholder={getLocalizedText(field.placeholder, lang)}
      value={displayValue}
      onChange={(e) => {
        const rawValue = e.target.value;
        const nextValue = isCharactersUpper ? rawValue.toUpperCase() : rawValue;
        const selStart = e.target.selectionStart;
        const selEnd = e.target.selectionEnd;

        if (
          isCharactersUpper &&
          nextValue !== rawValue &&
          selStart !== null &&
          selEnd !== null
        ) {
          pendingCursorRef.current = { start: selStart, end: selEnd };
        }

        onChange(nextValue);
      }}
      autoCapitalize={field.autoCapitalize}
      autoCorrect={isCharactersUpper ? "off" : undefined}
      spellCheck={isCharactersUpper ? false : undefined}
      maxLength={field.validation?.maxLength || undefined}
      minLength={field.validation?.minLength || undefined}
      className="w-full bg-transparent border-b-2 border-theme-primary/20 text-theme-primary focus:border-primary focus:outline-none text-2xl md:text-4xl py-2 px-2 text-center tracking-wide font-sans max-w-md transition-colors duration-300"
    />
  );
}
