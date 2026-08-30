import React from "react";
import type { FieldConfig, OptionConfig, Locale } from "../../core/types";
export interface NativeTabInputProps {
    field: FieldConfig;
    value: any;
    resolvedOptions: OptionConfig[];
    onChange: (value: any) => void;
    lang: Locale;
}
export default function TabInput({ value, resolvedOptions, onChange, lang, }: NativeTabInputProps): React.JSX.Element;
//# sourceMappingURL=TabInput.d.ts.map