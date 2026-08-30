"use client";

import React, { useRef, useEffect } from "react";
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

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  return (
    <input
      ref={inputRef}
      type="text"
      onKeyDown={onKeyDown}
      placeholder={getLocalizedText(field.placeholder, lang)}
      value={value ?? ""}
      onChange={(e) => {
        let val = e.target.value;
        if (field.autoCapitalize === "characters") {
          val = val.toUpperCase();
        }
        onChange(val);
      }}
      autoCapitalize={field.autoCapitalize}
      maxLength={field.validation?.maxLength || undefined}
      minLength={field.validation?.minLength || undefined}
      className="w-full bg-transparent border-b-2 border-theme-primary/20 text-theme-primary focus:border-primary focus:outline-none text-2xl md:text-4xl py-2 px-2 text-center tracking-wide font-sans max-w-md transition-colors duration-300"
    />
  );
}
