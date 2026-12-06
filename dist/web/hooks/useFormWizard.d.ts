import type { SchemaConfig, ModuleConfig, FormEngineProps, SerializableFormState, CalculationFunction, Locale, TypeformTranslations } from "../../core/types";
export interface UseFormWizardArgs {
    initialState?: SerializableFormState;
    onStateChange?: (state: SerializableFormState) => void;
    onComplete?: FormEngineProps["onComplete"];
    schema: SchemaConfig;
    calculationsRegistry?: Record<string, CalculationFunction>;
    validatorsRegistry?: Record<string, (value: any) => boolean>;
    source?: string;
    lang: Locale;
    skipReview?: boolean;
    skipTerms?: boolean;
    translations: TypeformTranslations;
    user?: any;
    authLoading?: boolean;
    initialModuleKey?: string | null;
}
export declare function useFormWizard({ initialState, onStateChange, onComplete, schema, calculationsRegistry, validatorsRegistry, lang, skipReview, skipTerms, translations, user, authLoading, initialModuleKey, }: UseFormWizardArgs): {
    user: any;
    authLoading: boolean;
    activeModule: string | null;
    setActiveModule: import("react").Dispatch<import("react").SetStateAction<string | null>>;
    formStatus: "editing" | "reviewing" | "submitting" | "submitted";
    setFormStatus: import("react").Dispatch<import("react").SetStateAction<"editing" | "reviewing" | "submitting" | "submitted">>;
    currentStepIndex: number;
    errorMsg: string | null;
    setErrorMsg: import("react").Dispatch<import("react").SetStateAction<string | null>>;
    isEditingFromReview: boolean;
    setIsEditingFromReview: import("react").Dispatch<import("react").SetStateAction<boolean>>;
    referenceId: string;
    showTermsModal: boolean;
    setShowTermsModal: import("react").Dispatch<import("react").SetStateAction<boolean>>;
    moduleConfig: ModuleConfig | null;
    answers: {
        [x: string]: any;
    };
    currentStepKey: string;
    currentField: import("../../core/types").FieldConfig | null;
    currentOptions: import("../../core/types").OptionConfig[];
    currentLabel: string;
    currentDescription: string | undefined;
    progressPercent: number;
    displayedTotal: number;
    isWiggling: boolean;
    activeSteps: string[];
    nonDeferredSteps: string[];
    handleModuleOpen: (moduleKey: string) => void;
    handleNext: () => void;
    handleSaveAndReturn: () => void;
    handleEditField: (stepKey: string) => void;
    handleSubmit: () => Promise<void>;
    handleBack: () => void;
    handleAnswerChange: (value: any) => void;
    handleUploadLater: () => void;
    handleAutoAdvance: () => void;
    handleKeyDown: (e: React.KeyboardEvent) => void;
    resolveLabel: (key: string, value: any) => string;
};
//# sourceMappingURL=useFormWizard.d.ts.map