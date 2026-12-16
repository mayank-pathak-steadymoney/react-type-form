import React from "react";
import type { ModuleConfig, FieldConfig, Locale } from "../core/types";
export interface ReviewScreenProps {
    moduleConfig: ModuleConfig;
    activeSteps: string[];
    answers: Record<string, any>;
    resolveLabel: (key: string, value: any) => string;
    onEditField: (stepKey: string) => void;
    onSubmit: () => void;
    onClose: () => void;
    lang: Locale;
    error?: string | null;
    isSubmitting?: boolean;
}
export declare function formatReviewValue(value: any, field: FieldConfig | undefined, answers: Record<string, any>, resolveLabel: (key: string, value: any) => string, key: string, lang: Locale): string;
export default function ReviewScreen({ moduleConfig, activeSteps, answers, resolveLabel, onEditField, onSubmit, onClose, lang, error, isSubmitting, }: ReviewScreenProps): React.JSX.Element;
//# sourceMappingURL=ReviewScreen.d.ts.map