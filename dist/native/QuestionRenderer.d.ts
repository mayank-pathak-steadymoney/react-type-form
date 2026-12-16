import React from "react";
import type { FieldConfig, OptionConfig, Locale } from "../core/types";
export interface NativeQuestionRendererProps {
    field: FieldConfig;
    fieldKey: string;
    value: any;
    answers: Record<string, any>;
    resolvedOptions: OptionConfig[];
    error: string | null;
    resolvedDescription?: string;
    label?: string;
    onChange: (value: any) => void;
    onAutoAdvance: () => void;
    onSubmitEditing?: () => void;
    lang: Locale;
}
export default function QuestionRenderer({ field, fieldKey, value, answers, resolvedOptions, error, resolvedDescription, label, onChange, onAutoAdvance, onSubmitEditing, lang, }: NativeQuestionRendererProps): React.JSX.Element;
//# sourceMappingURL=QuestionRenderer.d.ts.map