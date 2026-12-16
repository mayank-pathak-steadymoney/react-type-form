"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import type { OptionConfig, Locale } from "../../core/types";
import { getLocalizedText } from "../../core/utils";
import { useTypeformWeb } from "../context";

export interface SearchableSelectProps {
  options: OptionConfig[];
  value: any;
  onChange: (value: any) => void;
  placeholder?: string;
  autoFocus?: boolean;
  lang: Locale;
}

export default function SearchableSelect({
  options,
  value,
  onChange,
  placeholder,
  autoFocus,
  lang,
}: SearchableSelectProps) {
  const { t } = useTypeformWeb();
  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const selectedLabel = useMemo(() => {
    const option = options.find((o) => o.value === value);
    return option ? getLocalizedText(option.label, lang) : "";
  }, [options, value, lang]);

  const filteredOptions = useMemo(() => {
    return options.filter((opt) =>
      getLocalizedText(opt.label, lang).toLowerCase().includes(search.toLowerCase())
    );
  }, [options, search, lang]);

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    setHighlightedIndex(0);
  }, [search]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setIsOpen(true);
      setHighlightedIndex((prev) =>
        prev < filteredOptions.length - 1 ? prev + 1 : prev
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : 0));
    } else if (e.key === "Enter") {
      if (isOpen && filteredOptions[highlightedIndex]) {
        e.preventDefault();
        e.stopPropagation();
        onChange(filteredOptions[highlightedIndex].value);
        setSearch("");
        setIsOpen(false);
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  useEffect(() => {
    if (listRef.current && isOpen) {
      const activeEl = listRef.current.children[
        highlightedIndex
      ] as HTMLElement;
      if (activeEl) {
        const list = listRef.current;
        const activeTop = activeEl.offsetTop;
        const activeHeight = activeEl.offsetHeight;
        const listHeight = list.clientHeight;
        const listScroll = list.scrollTop;

        if (activeTop < listScroll) {
          list.scrollTop = activeTop;
        } else if (activeTop + activeHeight > listScroll + listHeight) {
          list.scrollTop = activeTop + activeHeight - listHeight;
        }
      }
    }
  }, [highlightedIndex, isOpen]);

  const typeToSearchLabel = t.typeToSearch;

  return (
    <div className="relative w-full max-w-lg mx-auto text-left">
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-autocomplete="list"
          className="w-full bg-transparent border-b-2 border-theme-primary/20 text-theme-primary focus:border-primary focus:outline-none text-2xl md:text-3xl py-2 px-2 text-center tracking-wide font-sans placeholder-primary/30"
          placeholder={placeholder || typeToSearchLabel}
          value={isOpen ? search : selectedLabel || search}
          onFocus={() => {
            setIsOpen(true);
            setSearch("");
          }}
          onBlur={() => {
            setTimeout(() => setIsOpen(false), 200);
          }}
          onChange={(e) => {
            setSearch(e.target.value);
            setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
        />
        <span className="absolute right-2 top-3 text-primary-light pointer-events-none opacity-60">
          ▼
        </span>
      </div>

      {isOpen && filteredOptions.length > 0 && (
        <div
          ref={listRef}
          role="listbox"
          className="absolute z-50 left-0 right-0 mt-2 max-h-48 md:max-h-60 overflow-y-auto bg-theme-primary/[0.04] border border-primary/30 rounded-xl shadow-2xl backdrop-blur-lg"
          style={{ scrollbarWidth: "thin" }}
        >
          {filteredOptions.map((opt, idx) => (
            <div
              key={String(opt.value)}
              role="option"
              aria-selected={opt.value === value}
              className={`px-6 py-3 cursor-pointer text-base md:text-lg transition-colors duration-200 font-sans ${
                idx === highlightedIndex
                  ? "bg-primary/20 text-primary-light font-medium"
                  : "text-theme-primary/80 hover:bg-theme-primary/5"
              }`}
              onMouseDown={(e) => {
                e.preventDefault();
                onChange(opt.value);
                setSearch("");
                setIsOpen(false);
              }}
            >
              {getLocalizedText(opt.label, lang)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
