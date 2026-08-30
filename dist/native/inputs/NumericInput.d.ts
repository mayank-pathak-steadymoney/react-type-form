import React from "react";
import type { FieldConfig, Locale } from "../../core/types";
export interface NativeNumericInputProps {
    field: FieldConfig;
    value: any;
    answers: Record<string, any>;
    onChange: (value: any) => void;
    lang: Locale;
}
export default function NumericInput({ field, value, answers, onChange, lang, }: NativeNumericInputProps): React.JSX.Element;
//# sourceMappingURL=NumericInput.d.ts.map