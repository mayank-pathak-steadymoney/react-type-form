"use client";

import React from "react";
import SearchableSelect from "./inputs/SearchableSelect";
import DatePicker from "./inputs/DatePicker";
import TabInput from "./inputs/TabInput";
import ChoiceInput from "./inputs/ChoiceInput";
import NumericInput from "./inputs/NumericInput";
import TextInput from "./inputs/TextInput";
import CardInput from "./inputs/CardInput";
import ReadonlyInput from "./inputs/ReadonlyInput";
import UploadInput from "./inputs/UploadInput";
import AddressInput from "./inputs/AddressInput";
import type { FieldConfig, OptionConfig, Locale } from "../core/types";
import { getLocalizedText, sanitizeHelpUrl } from "../core/utils";
import { useTypeformWeb } from "./context";

export interface QuestionRendererProps {
  field: FieldConfig;
  fieldKey: string;
  value: any;
  answers: Record<string, any>;
  resolvedOptions: OptionConfig[];
  error: string | null;
  resolvedDescription?: string;
  label?: string;
  onChange: (value: any) => void;
  onAutoAdvance: () => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  lang: Locale;
}

export default function QuestionRenderer({
  field,
  fieldKey,
  value,
  answers,
  resolvedOptions,
  error,
  resolvedDescription,
  label,
  onChange,
  onAutoAdvance,
  onKeyDown,
  lang,
}: QuestionRendererProps) {
  const { t } = useTypeformWeb();
  const displayLabel = label || getLocalizedText(field.label, lang);
  const safeHelpUrl = sanitizeHelpUrl(getLocalizedText(field.helpUrl, lang));
  const [showHelp, setShowHelp] = React.useState(false);

  React.useEffect(() => {
    setShowHelp(false);
    if (!safeHelpUrl) return;

    const timer = setTimeout(() => {
      setShowHelp(true);
    }, 2000);

    return () => clearTimeout(timer);
  }, [fieldKey, value, safeHelpUrl]);

  return (
    <div
      key={fieldKey}
      className="animate-slide-up-fade flex flex-col items-center text-center space-y-8 md:space-y-10"
    >
      {/* Question Title */}
      <h3 className="font-serif text-2xl sm:text-3xl md:text-4xl leading-tight font-medium text-theme-primary max-w-xl flex items-center justify-center gap-3">
        <span>{displayLabel}</span>
        {safeHelpUrl && (
          <a
            href={safeHelpUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`
              inline-flex items-center justify-center
              w-12 h-12 rounded-full text-xl font-sans font-semibold
              bg-primary-light/[0.04] border border-primary-light/[0.04] text-primary-light/80
              hover:bg-primary-light/20 hover:scale-105 active:scale-95
              shadow-sm shadow-primary-light/5
              transition-all duration-500 ease-out transform
              ${
                showHelp
                  ? "opacity-100 scale-100 translate-y-0"
                  : "opacity-0 scale-75 translate-y-2 pointer-events-none"
              }
            `}
            title="Need help understanding this question?"
          >
            ?
          </a>
        )}
      </h3>

      {/* Description */}
      {resolvedDescription && (
        <p className="font-sans text-xs sm:text-sm text-theme-primary/55 max-w-md">
          {resolvedDescription}
        </p>
      )}

      {/* Field Input */}
      <div className="w-full flex justify-center py-4">
        {field.type === "tab" && (
          <TabInput
            field={field}
            value={value}
            resolvedOptions={resolvedOptions}
            onChange={onChange}
            lang={lang}
          />
        )}

        {field.type === "choice" && (
          <ChoiceInput
            field={field}
            value={value}
            resolvedOptions={resolvedOptions}
            onChange={onChange}
            onAutoAdvance={onAutoAdvance}
            lang={lang}
          />
        )}

        {field.type === "dropdown" && (
          <SearchableSelect
            options={resolvedOptions}
            value={value}
            placeholder={getLocalizedText(field.placeholder, lang)}
            lang={lang}
            onChange={(val: any) => {
              onChange(val);
              if (field.autoAdvance) {
                onAutoAdvance();
              }
            }}
            autoFocus
          />
        )}

        {field.type === "numeric" && (
          <NumericInput
            field={field}
            value={value}
            answers={answers}
            onChange={onChange}
            onKeyDown={onKeyDown}
            lang={lang}
          />
        )}

        {field.type === "text" && (
          <TextInput
            field={field}
            value={value}
            onChange={onChange}
            onKeyDown={onKeyDown}
            lang={lang}
          />
        )}

        {field.type === "date" && (
          <DatePicker
            value={value ?? ""}
            onChange={onChange}
            placeholder={getLocalizedText(field.placeholder, lang) || t.datePlaceholder}
            onKeyDown={onKeyDown}
            label={getLocalizedText(field.label, lang)}
            defaultYear={field.defaultYear}
            lang={lang}
          />
        )}

        {field.type === "address" && (
          <AddressInput
            field={field}
            value={value ?? ""}
            onChange={onChange}
            onKeyDown={onKeyDown}
            lang={lang}
          />
        )}

        {field.type === "card" && (
          <CardInput
            field={field}
            value={value}
            onChange={onChange}
            onKeyDown={onKeyDown}
            lang={lang}
          />
        )}

        {field.type === "readonly" && (
          <ReadonlyInput
            field={field}
            value={value}
            answers={answers}
            lang={lang}
          />
        )}

        {field.type === "upload" && (
          <UploadInput
            field={field}
            value={value}
            onChange={onChange}
            lang={lang}
          />
        )}
      </div>

      {/* Hint */}
      {getLocalizedText(field.hint, lang) && field.type !== "readonly" && (
        <p className="font-sans text-xs text-theme-primary/40 max-w-md">
          {getLocalizedText(field.hint, lang)}
        </p>
      )}

      {/* Validation Error */}
      {error && (
        <div className="font-sans text-xs sm:text-sm text-primary-light bg-primary-light/10 px-4 py-2.5 rounded-lg border border-primary-light/30 max-w-md flex items-center gap-2 animate-bounce">
          <span>⚠</span>
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
