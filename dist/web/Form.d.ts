import React from "react";
import type { FormEngineProps } from "../core/types";
export interface WebFormProps extends FormEngineProps {
    termsText?: string | null;
    user?: any;
    authLoading?: boolean;
    initialModuleKey?: string | null;
    onLoginRequired?: (moduleKey?: string) => void;
    logo?: React.ReactNode;
}
export default function Form({ initialState, onStateChange, onComplete, schema: rawSchema, requestedFields, calculationsRegistry, validatorsRegistry, source, lang, dialogOnly, skipReview, skipTerms, contextBanner, translations, termsText, user, authLoading, initialModuleKey, onLoginRequired, logo, }: WebFormProps): React.JSX.Element;
//# sourceMappingURL=Form.d.ts.map