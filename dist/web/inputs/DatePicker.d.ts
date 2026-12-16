import React from "react";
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
export default function DatePicker({ value, onChange, placeholder, onKeyDown, label, defaultYear: defaultYearProp, lang, }: DatePickerProps): React.JSX.Element;
//# sourceMappingURL=DatePicker.d.ts.map