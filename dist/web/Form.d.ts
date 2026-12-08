import React from "react";
import type { FormEngineProps } from "../core/types";
export interface WebFormProps extends FormEngineProps {
    termsText?: string | null;
    termsError?: string | null;
    user?: any;
    authLoading?: boolean;
    initialModuleKey?: string | null;
    onLoginRequired?: (moduleKey?: string) => void;
    logo?: React.ReactNode;
    pdfjs?: any;
    hideCloseButton?: boolean;
}
export default function Form({ initialState, onStateChange, onComplete, schema: rawSchema, requestedFields, calculationsRegistry, validatorsRegistry, source, lang, dialogOnly, skipReview, skipTerms, contextBanner, translations, termsText, termsError, user, authLoading, initialModuleKey, onLoginRequired, logo, pdfjs, postalLookup, addressCountry, hideCloseButton, }: WebFormProps): React.JSX.Element;
//# sourceMappingURL=Form.d.ts.map