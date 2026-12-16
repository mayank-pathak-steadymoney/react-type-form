import React from "react";
import { TypeformTheme } from "./theme";
import type { FormEngineProps } from "../core/types";
export interface NativeFormProps extends FormEngineProps {
    termsText?: string | null;
    termsError?: string | null;
    theme?: Partial<TypeformTheme>;
    logo?: React.ReactNode;
}
export default function Form({ initialState, onStateChange, onComplete, schema: rawSchema, requestedFields, calculationsRegistry, validatorsRegistry, lang, dialogOnly, skipReview, skipTerms, contextBanner, translations, termsText, termsError, initialModuleKey, theme: customTheme, hideCloseButton, onClose, logo, fileUploadHandler, postalLookup, addressCountry, isModuleLocked, isModuleAccessLoading, onLockedModuleClick, lockedActionLabel, onOpenUrl, }: NativeFormProps): React.JSX.Element;
//# sourceMappingURL=Form.d.ts.map