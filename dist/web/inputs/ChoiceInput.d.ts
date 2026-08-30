import React from "react";
import type { FieldConfig, OptionConfig, Locale } from "../../core/types";
export interface ChoiceInputProps {
    field: FieldConfig;
    value: any;
    resolvedOptions: OptionConfig[];
    onChange: (value: any) => void;
    onAutoAdvance: () => void;
    lang: Locale;
}
export default function ChoiceInput({ field, value, resolvedOptions, onChange, onAutoAdvance, lang, }: ChoiceInputProps): React.JSX.Element;
//# sourceMappingURL=ChoiceInput.d.ts.map