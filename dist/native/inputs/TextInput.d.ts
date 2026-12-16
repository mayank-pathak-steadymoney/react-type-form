import React from "react";
import type { FieldConfig, Locale } from "../../core/types";
export interface NativeTextInputProps {
    field: FieldConfig;
    value: any;
    onChange: (value: any) => void;
    onSubmitEditing?: () => void;
    returnKeyType?: "done" | "next" | "go" | "search" | "send";
    autoFocus?: boolean;
    lang: Locale;
}
export default function TextInput({ field, value, onChange, onSubmitEditing, returnKeyType, autoFocus, lang, }: NativeTextInputProps): React.JSX.Element;
//# sourceMappingURL=TextInput.d.ts.map