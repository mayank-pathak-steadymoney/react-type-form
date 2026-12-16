import React from "react";
import type { FieldConfig, Locale } from "../../core/types";
export interface NativeDatePickerProps {
    field: FieldConfig;
    value: string;
    onChange: (value: string) => void;
    onSubmitEditing?: () => void;
    returnKeyType?: "done" | "next" | "go" | "search" | "send";
    autoFocus?: boolean;
    lang: Locale;
}
export default function DatePicker({ field, value, onChange, onSubmitEditing, returnKeyType, autoFocus, lang, }: NativeDatePickerProps): React.JSX.Element;
//# sourceMappingURL=DatePicker.d.ts.map