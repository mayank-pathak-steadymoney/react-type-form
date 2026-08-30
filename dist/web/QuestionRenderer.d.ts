import React from "react";
import type { FieldConfig, OptionConfig, Locale } from "../core/types";
export interface QuestionRendererProps {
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
    onKeyDown: (e: React.KeyboardEvent) => void;
    lang: Locale;
}
export default function QuestionRenderer({ field, fieldKey, value, answers, resolvedOptions, error, resolvedDescription, label, onChange, onAutoAdvance, onKeyDown, lang, }: QuestionRendererProps): React.JSX.Element;
//# sourceMappingURL=QuestionRenderer.d.ts.map