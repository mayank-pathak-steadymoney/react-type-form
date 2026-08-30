import React from "react";
import type { OptionConfig, Locale } from "../../core/types";
export interface SearchableSelectProps {
    options: OptionConfig[];
    value: any;
    onChange: (value: any) => void;
    placeholder?: string;
    autoFocus?: boolean;
    lang: Locale;
}
export default function SearchableSelect({ options, value, onChange, placeholder, autoFocus, lang, }: SearchableSelectProps): React.JSX.Element;
//# sourceMappingURL=SearchableSelect.d.ts.map