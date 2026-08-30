import React from "react";
import type { OptionConfig, Locale } from "../../core/types";
export interface NativePickerSelectProps {
    options: OptionConfig[];
    value: any;
    onChange: (value: any) => void;
    placeholder?: string;
    lang: Locale;
}
export default function PickerSelect({ options, value, onChange, placeholder, lang, }: NativePickerSelectProps): React.JSX.Element;
//# sourceMappingURL=PickerSelect.d.ts.map