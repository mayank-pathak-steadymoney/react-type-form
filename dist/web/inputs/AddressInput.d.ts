import React from "react";
import type { FieldConfig, Locale } from "../../core/types";
export interface AddressInputProps {
    field: FieldConfig;
    value: string;
    onChange: (value: string) => void;
    onKeyDown: (e: React.KeyboardEvent) => void;
    lang: Locale;
}
export default function AddressInput({ value, onChange, onKeyDown, }: AddressInputProps): React.JSX.Element;
//# sourceMappingURL=AddressInput.d.ts.map