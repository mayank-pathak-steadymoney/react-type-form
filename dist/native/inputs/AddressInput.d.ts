import React from "react";
import type { FieldConfig, Locale } from "../../core/types";
export interface NativeAddressInputProps {
    field: FieldConfig;
    value: string;
    onChange: (value: string) => void;
    lang: Locale;
}
export default function AddressInput({ value, onChange, }: NativeAddressInputProps): React.JSX.Element;
//# sourceMappingURL=AddressInput.d.ts.map