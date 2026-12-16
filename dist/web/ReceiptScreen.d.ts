import React from "react";
import type { Locale, ModuleConfig, SuccessScreenConfig } from "../core/types";
export interface ReceiptScreenProps {
    config: SuccessScreenConfig;
    moduleConfig?: ModuleConfig | null;
    activeSteps?: string[];
    requestedFields?: string[];
    answers: Record<string, any>;
    resolveLabel: (key: string, value: any) => string;
    referenceId: string;
    onClose: () => void;
    lang: Locale;
}
export default function ReceiptScreen({ config, moduleConfig, activeSteps, requestedFields, answers, resolveLabel, referenceId, onClose, lang, }: ReceiptScreenProps): React.JSX.Element;
//# sourceMappingURL=ReceiptScreen.d.ts.map