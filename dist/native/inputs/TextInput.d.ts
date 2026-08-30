import React from "react";
import type { FieldConfig, Locale } from "../../core/types";
export interface NativeTextInputProps {
    field: FieldConfig;
    value: any;
    onChange: (value: any) => void;
    lang: Locale;
}
export default function TextInput({ field, value, onChange, lang, }: NativeTextInputProps): React.JSX.Element;
//# sourceMappingURL=TextInput.d.ts.map