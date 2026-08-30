import React from "react";
import type { FieldConfig, Locale } from "../../core/types";
export interface UploadInputProps {
    field: FieldConfig;
    value: any;
    onChange: (value: any) => void;
    lang: Locale;
}
export default function UploadInput({ field, value, onChange, }: UploadInputProps): React.JSX.Element;
//# sourceMappingURL=UploadInput.d.ts.map