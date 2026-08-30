import React from "react";
import type { SuccessScreenConfig, Locale } from "../core/types";
export interface NativeReceiptScreenProps {
    config: SuccessScreenConfig;
    answers: Record<string, any>;
    resolveLabel: (key: string, value: any) => string;
    referenceId: string;
    onClose: () => void;
    lang: Locale;
}
export default function ReceiptScreen({ config, answers, resolveLabel, referenceId, onClose, lang, }: NativeReceiptScreenProps): React.JSX.Element;
//# sourceMappingURL=ReceiptScreen.d.ts.map