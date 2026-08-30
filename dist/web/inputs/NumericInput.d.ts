import React from "react";
import type { FieldConfig, Locale } from "../../core/types";
export interface NumericInputProps {
    field: FieldConfig;
    value: any;
    answers: Record<string, any>;
    onChange: (value: any) => void;
    onKeyDown: (e: React.KeyboardEvent) => void;
    lang: Locale;
}
export default function NumericInput({ field, value, answers, onChange, onKeyDown, lang, }: NumericInputProps): React.JSX.Element;
//# sourceMappingURL=NumericInput.d.ts.map