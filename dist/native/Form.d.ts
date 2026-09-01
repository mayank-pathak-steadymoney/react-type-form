import React from "react";
import { TypeformTheme } from "./theme";
import type { FormEngineProps } from "../core/types";
export interface NativeFormProps extends FormEngineProps {
    termsText?: string | null;
    initialModuleKey?: string | null;
    theme?: Partial<TypeformTheme>;
    onClose?: () => void;
    logo?: React.ReactNode;
}
export default function Form({ initialState, onStateChange, onComplete, schema: rawSchema, requestedFields, calculationsRegistry, validatorsRegistry, source, lang, skipReview, skipTerms, translations, termsText, initialModuleKey, theme: customTheme, onClose, logo, }: NativeFormProps): React.JSX.Element;
//# sourceMappingURL=Form.d.ts.map