import React from "react";
import type { FieldConfig, Locale } from "../../core/types";
export interface NativeUploadInputProps {
    field: FieldConfig;
    value: any;
    onChange: (value: any) => void;
    lang: Locale;
}
export default function UploadInput({ field, value, onChange, }: NativeUploadInputProps): React.JSX.Element;
//# sourceMappingURL=UploadInput.d.ts.map