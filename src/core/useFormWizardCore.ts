import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import {
  getActiveSteps,
  filterVisibleAnswers,
  parseIteratedKey,
  collectRepeatableSegmentData,
  formatStepLabel,
  resolveFieldDisplayLabel,
} from "./visibility";
import { validateModuleStep } from "./validation";
import {
  resolveOptions,
  normalizeSubmitResult,
  extractErrorMessage,
  assertTranslations,
  normalizeFieldValue,
  normalizeAnswersForModule,
} from "./utils";
import { resolveCalculatedValues, resolveDescriptions } from "./calculations";
import type {
  SchemaConfig,
  ModuleConfig,
  FormEngineProps,
  SerializableFormState,
  CalculationFunction,
  Locale,
  TypeformTranslations,
} from "./types";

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

export function useFormWizardCore({
  initialState,
  onStateChange,
  onComplete,
  schema,
  calculationsRegistry = {},
  validatorsRegistry = {},
  lang,
  skipReview = false,
  skipTerms = false,
  translations,
  initialModuleKey = null,
  dialogOnly = false,
  isModuleLocked = false,
  isModuleAccessLoading = false,
}: UseFormWizardCoreArgs) {
  assertTranslations(translations);

  const [activeModule, setActiveModule] = useState<string | null>(() => {
    if (initialState?.activeModule && schema.modules[initialState.activeModule]) {
      return initialState.activeModule;
    }
    if (
      !isModuleAccessLoading &&
      !isModuleLocked &&
      initialModuleKey &&
      schema.modules[initialModuleKey]
    ) {
      return initialModuleKey;
    }
    if (dialogOnly && !initialModuleKey && Object.keys(schema.modules).length === 1) {
      return Object.keys(schema.modules)[0];
    }
    return null;
  });

  const [userAnswers, setUserAnswers] = useState<Record<string, any>>(() => {
    const initialMod =
      initialState?.activeModule && schema.modules[initialState.activeModule]
        ? initialState.activeModule
        : initialModuleKey && schema.modules[initialModuleKey]
        ? initialModuleKey
        : null;
    return normalizeAnswersForModule(
      schema,
      initialMod,
      initialState?.answers ?? {}
    );
  });

  const [skippedUploads, setSkippedUploads] = useState<string[]>(() => {
    return (initialState?.answers?.__skippedUploads as string[]) ?? [];
  });

  const [currentStepIndex, setCurrentStepIndex] = useState(
    initialState?.currentStepIndex ?? 0
  );

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [formStatus, setFormStatus] = useState<
    "editing" | "reviewing" | "submitting" | "submitted"
  >("editing");
  const [isEditingFromReview, setIsEditingFromReview] = useState(false);
  const [referenceId, setReferenceId] = useState("");
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isSubmittingRef = useRef(false);
  const isMountedRef = useRef(true);
  const autoAdvanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastAppliedInitialKeyRef = useRef<string | null>(
    !isModuleAccessLoading &&
      !isModuleLocked &&
      initialModuleKey &&
      schema.modules[initialModuleKey]
      ? initialModuleKey
      : null
  );

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (autoAdvanceTimerRef.current) {
        clearTimeout(autoAdvanceTimerRef.current);
      }
    };
  }, []);

  // Auto-open initialModuleKey once per key once access loading finishes and module is unlocked
  useEffect(() => {
    if (!initialModuleKey) {
      lastAppliedInitialKeyRef.current = null;
      return;
    }
    if (isModuleAccessLoading || isModuleLocked) return;
    if (!schema.modules[initialModuleKey]) return;
    if (lastAppliedInitialKeyRef.current === initialModuleKey) return;

    lastAppliedInitialKeyRef.current = initialModuleKey;
    if (!activeModule) {
      setUserAnswers((prev) =>
        normalizeAnswersForModule(schema, initialModuleKey, prev)
      );
      setActiveModule(initialModuleKey);
    }
  }, [
    initialModuleKey,
    isModuleAccessLoading,
    isModuleLocked,
    schema.modules,
    activeModule,
  ]);

  const moduleConfig = useMemo<ModuleConfig | null>(() => {
    if (!activeModule || !schema.modules[activeModule]) return null;
    return schema.modules[activeModule];
  }, [activeModule, schema.modules]);

  const calculatedValues = useMemo(() => {
    return resolveCalculatedValues(moduleConfig, userAnswers, calculationsRegistry);
  }, [moduleConfig, userAnswers, calculationsRegistry]);

  const resolvedDescriptions = useMemo(() => {
    return resolveDescriptions(
      moduleConfig,
      userAnswers,
      calculatedValues,
      calculationsRegistry
    );
  }, [moduleConfig, userAnswers, calculatedValues, calculationsRegistry]);

  const answers = useMemo(
    () => ({ ...userAnswers, ...calculatedValues }),
    [userAnswers, calculatedValues]
  );

  const baseSteps = useMemo(() => {
    if (!moduleConfig) return [];
    return getActiveSteps(moduleConfig, answers);
  }, [moduleConfig, answers]);

  const nonDeferredSteps = useMemo(() => {
    return baseSteps.filter((step) => !skippedUploads.includes(step));
  }, [baseSteps, skippedUploads]);

  const deferredSteps = useMemo(() => {
    return baseSteps.filter((step) => skippedUploads.includes(step));
  }, [baseSteps, skippedUploads]);

  const activeSteps = useMemo(() => {
    return [...nonDeferredSteps, ...deferredSteps];
  }, [nonDeferredSteps, deferredSteps]);

  const currentStepKey = activeSteps[currentStepIndex] ?? null;
  const { baseKey: currentBaseKey } = currentStepKey
    ? parseIteratedKey(currentStepKey)
    : { baseKey: null };
  const currentField =
    currentBaseKey && moduleConfig
      ? moduleConfig.fields[currentBaseKey]
      : null;
  const currentOptions = currentField
    ? resolveOptions(currentField, schema.sharedOptions)
    : [];

  const currentLabel = useMemo(() => {
    return formatStepLabel(moduleConfig, currentStepKey, currentField, lang);
  }, [moduleConfig, currentStepKey, currentField, lang]);

  const currentDescription = currentBaseKey
    ? resolvedDescriptions[currentBaseKey] ??
      (typeof currentField?.description === "string"
        ? currentField.description
        : undefined)
    : undefined;

  const progressPercent = useMemo(() => {
    if (activeSteps.length === 0) return 0;
    return Math.round((currentStepIndex / activeSteps.length) * 100);
  }, [currentStepIndex, activeSteps.length]);

  useEffect(() => {
    if (activeSteps.length > 0 && currentStepIndex >= activeSteps.length) {
      setCurrentStepIndex(activeSteps.length - 1);
    }
  }, [activeSteps.length, currentStepIndex]);

  useEffect(() => {
    onStateChange?.({ activeModule, currentStepIndex, answers });
  }, [activeModule, currentStepIndex, answers, onStateChange]);

  const clearAutoAdvanceTimer = useCallback(() => {
    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = null;
    }
  }, []);

  const handleModuleOpen = useCallback(
    (moduleKey: string) => {
      clearAutoAdvanceTimer();
      setActiveModule(moduleKey);
      setUserAnswers({});
      setSkippedUploads([]);
      setCurrentStepIndex(0);
      setErrorMsg(null);
      setFormStatus("editing");
      setIsEditingFromReview(false);
      setShowTermsModal(false);
      setReferenceId("");
    },
    [clearAutoAdvanceTimer]
  );

  const handleSubmit = useCallback(async () => {
    if (isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setErrorMsg(null);
    setFormStatus("submitting");

    const cleanAnswers = filterVisibleAnswers(moduleConfig, answers);

    let payload = cleanAnswers;
    if (moduleConfig?.submission.transformRule) {
      const transform = calculationsRegistry[moduleConfig.submission.transformRule];
      if (transform) payload = transform(cleanAnswers);
    }

    try {
      const outcome = normalizeSubmitResult(await onComplete?.(payload));
      if (!isMountedRef.current) return;
      if (!outcome.ok) {
        setErrorMsg(outcome.error);
        setFormStatus(skipReview ? "editing" : "reviewing");
        return;
      }
      setReferenceId(outcome.referenceId);
      setFormStatus("submitted");
    } catch (error: unknown) {
      if (!isMountedRef.current) return;
      setFormStatus(skipReview ? "editing" : "reviewing");
      setErrorMsg(extractErrorMessage(error, translations.submissionFailed));
    } finally {
      isSubmittingRef.current = false;
      if (isMountedRef.current) {
        setIsSubmitting(false);
      }
    }
  }, [
    answers,
    moduleConfig,
    calculationsRegistry,
    onComplete,
    skipReview,
    translations.submissionFailed,
  ]);

  const syncRepeatableSegments = useCallback(() => {
    if (!moduleConfig?.repeatableSegments) return;
    const segData = collectRepeatableSegmentData(moduleConfig, answers, activeSteps);
    setUserAnswers((prev) => {
      const next = { ...prev };
      for (const segKey of Object.keys(moduleConfig.repeatableSegments!)) {
        const rsKey = `__rs_${segKey}`;
        if (segData[rsKey]) {
          next[rsKey] = segData[rsKey];
        } else {
          delete next[rsKey];
        }
      }
      return next;
    });
  }, [moduleConfig, answers, activeSteps]);

  const handleNext = useCallback(() => {
    clearAutoAdvanceTimer();
    if (!currentField || !currentStepKey) return;
    setErrorMsg(null);

    const error = validateModuleStep({
      moduleConfig,
      stepKey: currentStepKey,
      field: currentField,
      value: answers[currentStepKey],
      validatorsRegistry,
      lang,
      translations,
    });
    if (error) {
      setErrorMsg(error);
      return;
    }

    syncRepeatableSegments();

    if (currentStepIndex < activeSteps.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    } else if (skipReview) {
      if (skipTerms) {
        void handleSubmit();
      } else {
        setShowTermsModal(true);
      }
    } else {
      setFormStatus("reviewing");
    }
  }, [
    clearAutoAdvanceTimer,
    currentField,
    currentStepKey,
    moduleConfig,
    answers,
    validatorsRegistry,
    lang,
    translations,
    syncRepeatableSegments,
    currentStepIndex,
    activeSteps.length,
    skipReview,
    skipTerms,
    handleSubmit,
  ]);

  const handleSaveAndReturn = useCallback(() => {
    clearAutoAdvanceTimer();
    if (!currentField || !currentStepKey) return;
    setErrorMsg(null);

    const error = validateModuleStep({
      moduleConfig,
      stepKey: currentStepKey,
      field: currentField,
      value: answers[currentStepKey],
      validatorsRegistry,
      lang,
      translations,
    });
    if (error) {
      setErrorMsg(error);
      return;
    }

    syncRepeatableSegments();
    setFormStatus("reviewing");
    setIsEditingFromReview(false);
  }, [
    clearAutoAdvanceTimer,
    currentField,
    currentStepKey,
    moduleConfig,
    answers,
    validatorsRegistry,
    lang,
    translations,
    syncRepeatableSegments,
  ]);

  const handleEditField = useCallback(
    (stepKey: string) => {
      clearAutoAdvanceTimer();
      const idx = activeSteps.indexOf(stepKey);
      if (idx !== -1) {
        setCurrentStepIndex(idx);
        setIsEditingFromReview(true);
        setFormStatus("editing");
        setErrorMsg(null);
      }
    },
    [clearAutoAdvanceTimer, activeSteps]
  );

  const handleBack = useCallback(() => {
    clearAutoAdvanceTimer();
    setErrorMsg(null);
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  }, [clearAutoAdvanceTimer, currentStepIndex]);

  const handleAnswerChange = useCallback(
    (value: any) => {
      if (!currentStepKey) return;
      const normalized = normalizeFieldValue(currentField, value);
      setUserAnswers((prev) => ({ ...prev, [currentStepKey]: normalized }));
      setErrorMsg(null);
    },
    [currentStepKey, currentField]
  );

  const handleUploadLater = useCallback(() => {
    clearAutoAdvanceTimer();
    if (!currentStepKey || currentField?.type !== "upload") return;
    if (
      currentStepIndex >= nonDeferredSteps.length ||
      currentStepIndex >= activeSteps.length - 1
    ) {
      return;
    }
    const nextSkipped = skippedUploads.includes(currentStepKey)
      ? skippedUploads
      : [...skippedUploads, currentStepKey];
    setSkippedUploads(nextSkipped);
    setUserAnswers((prev) => ({
      ...prev,
      __skippedUploads: nextSkipped,
    }));
  }, [
    clearAutoAdvanceTimer,
    currentStepKey,
    currentField,
    currentStepIndex,
    nonDeferredSteps.length,
    activeSteps.length,
    skippedUploads,
  ]);

  const advanceActionRef = useRef<() => void>(() => {});
  advanceActionRef.current = isEditingFromReview ? handleSaveAndReturn : handleNext;

  const handleAutoAdvance = useCallback(() => {
    clearAutoAdvanceTimer();
    autoAdvanceTimerRef.current = setTimeout(() => {
      autoAdvanceTimerRef.current = null;
      advanceActionRef.current();
    }, 180);
  }, [clearAutoAdvanceTimer]);

  const resolveLabel = useCallback(
    (key: string, value: any): string => {
      return resolveFieldDisplayLabel(schema, moduleConfig, key, value, lang);
    },
    [schema, moduleConfig, lang]
  );

  return {
    activeModule,
    setActiveModule,
    formStatus,
    setFormStatus,
    currentStepIndex,
    errorMsg,
    setErrorMsg,
    isEditingFromReview,
    setIsEditingFromReview,
    referenceId,
    showTermsModal,
    setShowTermsModal,
    isSubmitting,
    moduleConfig,
    answers,
    currentStepKey,
    currentField,
    currentOptions,
    currentLabel,
    currentDescription,
    progressPercent,
    activeSteps,
    nonDeferredSteps,
    handleModuleOpen,
    handleNext,
    handleSaveAndReturn,
    handleEditField,
    handleSubmit,
    handleBack,
    handleAnswerChange,
    handleUploadLater,
    handleAutoAdvance,
    resolveLabel,
  };
}
