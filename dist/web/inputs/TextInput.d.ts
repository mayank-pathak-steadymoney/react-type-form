import React from "react";
import type { FieldConfig, Locale } from "../../core/types";
export interface TextInputProps {
    field: FieldConfig;
    value: any;
    onChange: (value: any) => void;
    onKeyDown: (e: React.KeyboardEvent) => void;
    lang: Locale;
}
export default function TextInput({ field, value, onChange, onKeyDown, lang, }: TextInputProps): React.JSX.Element;
//# sourceMappingURL=TextInput.d.ts.map