"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import type { Locale } from "../../core/types";

export interface DatePickerProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  label?: string;
  defaultYear?: number;
  lang: Locale;
}

export default function DatePicker({
  value,
  onChange,
  placeholder,
  onKeyDown,
  label = "",
  defaultYear: defaultYearProp,
  lang,
}: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const months = useMemo(() => {
    const formatter = new Intl.DateTimeFormat(lang, { month: "long" });
    return Array.from({ length: 12 }, (_, i) => formatter.format(new Date(2000, i, 1)));
  }, [lang]);

  const daysOfWeek = useMemo(() => {
    const formatter = new Intl.DateTimeFormat(lang, { weekday: "short" });
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(2000, 0, 2 + i);
      const text = formatter.format(d).replace(/\.$/, "");
      return text.length > 2 ? text.substring(0, 2) : text;
    });
  }, [lang]);

  const parsedDate = useMemo(() => {
    if (!value) return null;
    const parts = value.split("/");
    if (parts.length !== 3) return null;
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const year = parseInt(parts[2], 10);
    if (isNaN(day) || isNaN(month) || isNaN(year)) return null;
    const date = new Date(year, month, day);
    if (date.getFullYear() !== year || date.getMonth() !== month || date.getDate() !== day) {
      return null;
    }
    return date;
  }, [value]);

  const currentYear = new Date().getFullYear();
  const defaultYear = defaultYearProp ?? currentYear;

  const [viewMonth, setViewMonth] = useState<number>(() => {
    if (parsedDate) return parsedDate.getMonth();
    return new Date().getMonth();
  });

  const [viewYear, setViewYear] = useState<number>(() => {
    if (parsedDate) return parsedDate.getFullYear();
    return defaultYear;
  });

  useEffect(() => {
    if (parsedDate) {
      setViewMonth(parsedDate.getMonth());
      setViewYear(parsedDate.getFullYear());
    } else {
      setViewYear(defaultYear);
    }
  }, [parsedDate, defaultYear]);

  useEffect(() => {
    function handleClickOutside(event: PointerEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("pointerdown", handleClickOutside);
    return () => document.removeEventListener("pointerdown", handleClickOutside);
  }, []);

  const years = useMemo(() => {
    const list = [];
    const maxYear = currentYear + 10;
    for (let y = maxYear; y >= 1920; y--) {
      list.push(y);
    }
    return list;
  }, [currentYear]);

  const calendarDays = useMemo(() => {
    const firstDayIndex = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const days = [];
    for (let i = 0; i < firstDayIndex; i++) {
      days.push(null);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      days.push(d);
    }
    return days;
  }, [viewMonth, viewYear]);

  const handleMonthChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setViewMonth(parseInt(e.target.value, 10));
  };

  const handleYearChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setViewYear(parseInt(e.target.value, 10));
  };

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((prev) => Math.max(1920, prev - 1));
    } else {
      setViewMonth((prev) => prev - 1);
    }
  };

  const handleNextMonth = () => {
    const maxYear = currentYear + 10;
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((prev) => Math.min(maxYear, prev + 1));
    } else {
      setViewMonth((prev) => prev + 1);
    }
  };

  const handleDaySelect = (day: number) => {
    const dd = String(day).padStart(2, "0");
    const mm = String(viewMonth + 1).padStart(2, "0");
    const yyyy = String(viewYear);
    onChange(`${dd}/${mm}/${yyyy}`);
    setIsOpen(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextRaw = e.target.value;
    const prevValue = value || "";

    if (nextRaw.length < prevValue.length) {
      onChange(nextRaw.replace(/[^\d/]/g, "").slice(0, 10));
      return;
    }

    const digits = nextRaw.replace(/\D/g, "").slice(0, 8);
    let formatted = digits;
    if (digits.length > 4) {
      formatted = `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
    } else if (digits.length > 2) {
      formatted = `${digits.slice(0, 2)}/${digits.slice(2)}`;
    }

    if ((digits.length === 2 || digits.length === 4) && !formatted.endsWith("/")) {
      formatted = `${formatted}/`;
    }

    onChange(formatted);
  };

  const today = new Date();
  const todayDate = today.getDate();
  const todayMonth = today.getMonth();
  const todayYear = today.getFullYear();

  return (
    <div ref={containerRef} className="relative w-full max-w-sm mx-auto select-none">
      <div className="relative flex items-center border-b-2 border-theme-primary/20 focus-within:border-primary transition-colors duration-300">
        <input
          ref={inputRef}
          type="text"
          inputMode="numeric"
          placeholder={placeholder}
          value={value}
          onChange={handleInputChange}
          onKeyDown={onKeyDown}
          onFocus={() => {
            setIsOpen(
              typeof window !== "undefined" &&
                window.matchMedia("(min-width: 768px) and (pointer: fine)").matches
            );
          }}
          className="w-full bg-transparent text-theme-primary focus:outline-none text-2xl md:text-3xl py-2 pr-10 text-center font-sans tracking-wide"
        />
        <button
          type="button"
          aria-label="Open calendar"
          aria-expanded={isOpen}
          onClick={() => {
            setIsOpen((prev) => {
              const next = !prev;
              if (next) {
                inputRef.current?.blur();
              }
              return next;
            });
          }}
          className="absolute right-2 text-theme-primary/50 hover:text-primary transition-colors focus:outline-none"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
            className="w-6 h-6"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5"
            />
          </svg>
        </button>
      </div>

      {isOpen && (
        <div className="relative md:absolute left-1/2 -translate-x-1/2 mt-3 w-[320px] max-w-[calc(100vw-2rem)] z-50">
          <div className="bg-background border border-primary/30 rounded-2xl p-4 shadow-xl animate-slide-up-fade">
          <div className="flex items-center justify-between mb-4">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1 hover:text-primary transition-colors text-theme-primary/60 focus:outline-none"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
              </svg>
            </button>

            <div className="flex gap-2">
              <select
                value={viewMonth}
                onChange={handleMonthChange}
                className="bg-theme-primary/[0.06] border border-theme-primary/10 text-theme-primary rounded-lg px-2 py-1 text-xs focus:outline-none focus:border-primary cursor-pointer"
              >
                {months.map((name, idx) => (
                  <option key={name} value={idx}>{name}</option>
                ))}
              </select>

              <select
                value={viewYear}
                onChange={handleYearChange}
                className="bg-theme-primary/[0.06] border border-theme-primary/10 text-theme-primary rounded-lg px-2 py-1 text-xs focus:outline-none focus:border-primary cursor-pointer"
              >
                {years.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1 hover:text-primary transition-colors text-theme-primary/60 focus:outline-none"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
              </svg>
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-theme-primary/40 mb-2 tracking-wider uppercase">
            {daysOfWeek.map((d, idx) => (
              <div key={`${d}-${idx}`}>{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {calendarDays.map((day, idx) => {
              if (day === null) {
                return <div key={`empty-${idx}`} className="h-8" />;
              }

              const isSelected = parsedDate &&
                parsedDate.getDate() === day &&
                parsedDate.getMonth() === viewMonth &&
                parsedDate.getFullYear() === viewYear;

              const isToday = todayDate === day &&
                todayMonth === viewMonth &&
                todayYear === viewYear;

              return (
                <button
                  key={`day-${day}`}
                  type="button"
                  onClick={() => handleDaySelect(day)}
                  className={`
                    h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold transition-all focus:outline-none
                    ${isSelected
                      ? "bg-gradient-to-r from-primary to-primary-light text-theme-primary font-bold shadow-[0_0_10px_rgba(var(--primary-rgb),0.4)]"
                      : isToday
                        ? "border border-primary text-primary-light hover:bg-primary/10"
                        : "text-theme-primary/80 hover:bg-theme-primary/10 hover:text-theme-primary"
                    }
                  `}
                >
                  {day}
                </button>
              );
            })}
          </div>
          </div>
        </div>
      )}
    </div>
  );
}
