import React from "react";
import type { Locale, SuccessScreenConfig } from "../core/types";
export interface ReceiptScreenProps {
    config: SuccessScreenConfig;
    answers: Record<string, any>;
    resolveLabel: (key: string, value: any) => string;
    referenceId: string;
    onClose: () => void;
    lang: Locale;
}
export default function ReceiptScreen({ config, answers, resolveLabel, referenceId, onClose, lang, }: ReceiptScreenProps): React.JSX.Element;
//# sourceMappingURL=ReceiptScreen.d.ts.map