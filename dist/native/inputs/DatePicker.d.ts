import React from "react";
import type { FieldConfig, Locale } from "../../core/types";
export interface NativeDatePickerProps {
    field: FieldConfig;
    value: string;
    onChange: (value: string) => void;
    lang: Locale;
}
export default function DatePicker({ field, value, onChange, lang, }: NativeDatePickerProps): React.JSX.Element;
//# sourceMappingURL=DatePicker.d.ts.map