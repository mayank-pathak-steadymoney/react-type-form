import React from "react";
import type { FieldConfig, Locale } from "../../core/types";
export interface NativeReadonlyInputProps {
    field: FieldConfig;
    value: any;
    answers: Record<string, any>;
    lang: Locale;
}
export default function ReadonlyInput({ field, value, answers, lang, }: NativeReadonlyInputProps): React.JSX.Element;
//# sourceMappingURL=ReadonlyInput.d.ts.map