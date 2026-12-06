import React from "react";
import { FileUploadHandler } from "./context";
import { TypeformTheme } from "./theme";
import type { FormEngineProps } from "../core/types";
export interface NativeFormProps extends FormEngineProps {
    termsText?: string | null;
    termsError?: string | null;
    initialModuleKey?: string | null;
    theme?: Partial<TypeformTheme>;
    onClose?: () => void;
    logo?: React.ReactNode;
    fileUploadHandler?: FileUploadHandler;
}
export default function Form({ initialState, onStateChange, onComplete, schema: rawSchema, requestedFields, calculationsRegistry, validatorsRegistry, source, lang, skipReview, skipTerms, translations, termsText, termsError, initialModuleKey, theme: customTheme, onClose, logo, fileUploadHandler, postalLookup, addressCountry, }: NativeFormProps): React.JSX.Element;
//# sourceMappingURL=Form.d.ts.map