import React from "react";
import type { FieldConfig, OptionConfig, Locale } from "../../core/types";
export interface TabInputProps {
    field: FieldConfig;
    value: any;
    resolvedOptions: OptionConfig[];
    onChange: (value: any) => void;
    lang: Locale;
}
export default function TabInput({ field, value, resolvedOptions, onChange, lang, }: TabInputProps): React.JSX.Element;
//# sourceMappingURL=TabInput.d.ts.map