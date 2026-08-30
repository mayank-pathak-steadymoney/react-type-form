import React from "react";
import type { FieldConfig, Locale } from "../../core/types";
export interface CardInputProps {
    field: FieldConfig;
    value: any;
    onChange: (value: any) => void;
    onKeyDown: (e: React.KeyboardEvent) => void;
    lang: Locale;
}
export default function CardInput({ field, value, onChange, onKeyDown, lang, }: CardInputProps): React.JSX.Element;
//# sourceMappingURL=CardInput.d.ts.map