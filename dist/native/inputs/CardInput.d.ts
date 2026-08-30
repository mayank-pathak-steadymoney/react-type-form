import React from "react";
import type { FieldConfig, Locale } from "../../core/types";
export interface NativeCardInputProps {
    field: FieldConfig;
    value: any;
    onChange: (value: any) => void;
    lang: Locale;
}
export default function CardInput({ field, value, onChange, lang, }: NativeCardInputProps): React.JSX.Element;
//# sourceMappingURL=CardInput.d.ts.map