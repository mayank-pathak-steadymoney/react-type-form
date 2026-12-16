import React from "react";
import type { FormEngineProps } from "../core/types";
export interface WebFormProps extends FormEngineProps {
    termsText?: string | null;
    termsError?: string | null;
    logo?: React.ReactNode;
    pdfjs?: any;
}
export default function Form({ initialState, onStateChange, onComplete, schema: rawSchema, requestedFields, calculationsRegistry, validatorsRegistry, lang, dialogOnly, skipReview, skipTerms, contextBanner, translations, termsText, termsError, initialModuleKey, logo, pdfjs, postalLookup, addressCountry, hideCloseButton, onClose, fileUploadHandler, isModuleLocked, isModuleAccessLoading, onLockedModuleClick, lockedActionLabel, }: WebFormProps): React.JSX.Element;
//# sourceMappingURL=Form.d.ts.map