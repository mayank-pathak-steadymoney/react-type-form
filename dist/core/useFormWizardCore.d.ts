import type { SchemaConfig, ModuleConfig, FormEngineProps, SerializableFormState, CalculationFunction, Locale, TypeformTranslations } from "./types";
export interface UseFormWizardCoreArgs {
    initialState?: SerializableFormState;
    onStateChange?: (state: SerializableFormState) => void;
    onComplete?: FormEngineProps["onComplete"];
    schema: SchemaConfig;
    calculationsRegistry?: Record<string, CalculationFunction>;
    validatorsRegistry?: Record<string, (value: any) => boolean>;
    lang: Locale;
    skipReview?: boolean;
    skipTerms?: boolean;
    translations: TypeformTranslations;
    initialModuleKey?: string | null;
    dialogOnly?: boolean;
    isModuleLocked?: boolean;
    isModuleAccessLoading?: boolean;
}
export declare function useFormWizardCore({ initialState, onStateChange, onComplete, schema, calculationsRegistry, validatorsRegistry, lang, skipReview, skipTerms, translations, initialModuleKey, dialogOnly, isModuleLocked, isModuleAccessLoading, }: UseFormWizardCoreArgs): {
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
    isSubmitting: boolean;
    moduleConfig: ModuleConfig | null;
    answers: {
        [x: string]: any;
    };
    currentStepKey: string;
    currentField: import("./types").FieldConfig | null;
    currentOptions: import("./types").OptionConfig[];
    currentLabel: string;
    currentDescription: string | undefined;
    progressPercent: number;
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
    resolveLabel: (key: string, value: any) => string;
};
//# sourceMappingURL=useFormWizardCore.d.ts.map