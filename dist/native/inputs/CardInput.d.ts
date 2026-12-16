import React from "react";
import type { FieldConfig, Locale } from "../../core/types";
export interface NativeCardInputProps {
    field: FieldConfig;
    value: any;
    onChange: (value: any) => void;
    onSubmitEditing?: () => void;
    returnKeyType?: "done" | "next" | "go" | "search" | "send";
    autoFocus?: boolean;
    lang: Locale;
}
export default function CardInput({ field, value, onChange, onSubmitEditing, returnKeyType, autoFocus, lang, }: NativeCardInputProps): React.JSX.Element;
//# sourceMappingURL=CardInput.d.ts.map