import React from "react";
import type { ModuleConfig, Locale } from "../core/types";
export interface NativeReviewScreenProps {
    moduleConfig: ModuleConfig;
    activeSteps: string[];
    answers: Record<string, any>;
    resolveLabel: (key: string, value: any) => string;
    onEditField: (stepKey: string) => void;
    onSubmit: () => void;
    onClose: () => void;
    lang: Locale;
    error?: string | null;
}
export default function ReviewScreen({ moduleConfig, activeSteps, answers, resolveLabel, onEditField, onSubmit, onClose, lang, error, }: NativeReviewScreenProps): React.JSX.Element;
//# sourceMappingURL=ReviewScreen.d.ts.map