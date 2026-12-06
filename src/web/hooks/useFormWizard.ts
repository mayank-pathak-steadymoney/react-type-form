"use client";

import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import {
  getActiveSteps,
  evaluateVisibility,
  parseIteratedKey,
} from "../../core/visibility";
import { validateField } from "../../core/validation";
import {
  resolveOptions,
  getLocalizedText,
  normalizeSubmitResult,
  extractErrorMessage,
  assertTranslations,
} from "../../core/utils";
import { resolveCalculatedValues, resolveDescriptions } from "../../core/calculations";
import type {
  SchemaConfig,
  ModuleConfig,
  FormEngineProps,
  SerializableFormState,
  CalculationFunction,
  Locale,
  TypeformTranslations,
} from "../../core/types";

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

export function useFormWizard({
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
  user,
  authLoading = false,
  initialModuleKey = null,
}: UseFormWizardArgs) {
  assertTranslations(translations);
  const [activeModule, setActiveModule] = useState<string | null>(
    initialState?.activeModule ?? null
  );

  const [userAnswers, setUserAnswers] = useState<Record<string, any>>(
    initialState?.answers ?? {}
  );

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
  const [displayedTotal, setDisplayedTotal] = useState(0);
  const [isWiggling, setIsWiggling] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const prevTotalRef = useRef(0);

  // Sync initial module if provided
  useEffect(() => {
    if (authLoading) return;
    if (initialModuleKey && user && !activeModule) {
      setActiveModule(initialModuleKey);
    }
  }, [initialModuleKey, user, authLoading, activeModule]);

  // Derived: Module Configuration
  const moduleConfig = useMemo<ModuleConfig | null>(() => {
    if (!activeModule || !schema.modules[activeModule]) return null;
    return schema.modules[activeModule];
  }, [activeModule, schema.modules]);

  // Derived: Calculations
  const calculatedValues = useMemo(() => {
    return resolveCalculatedValues(moduleConfig, userAnswers, calculationsRegistry);
  }, [moduleConfig, userAnswers, calculationsRegistry]);

  // Derived: Dynamic Descriptions
  const resolvedDescriptions = useMemo(() => {
    return resolveDescriptions(
      moduleConfig,
      userAnswers,
      calculatedValues,
      calculationsRegistry
    );
  }, [moduleConfig, userAnswers, calculatedValues, calculationsRegistry]);

  // Derived: Combined Answers
  const answers = useMemo(
    () => ({ ...userAnswers, ...calculatedValues }),
    [userAnswers, calculatedValues]
  );

  // Derived: Step Pipeline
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

  const activeStepsRef = useRef(activeSteps);
  activeStepsRef.current = activeSteps;

  // Derived: Current Step Details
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
    if (!currentField || !currentStepKey) return "";
    const { baseKey, iteration } = parseIteratedKey(currentStepKey);

    if (moduleConfig?.repeatableSegments) {
      for (const [segKey, seg] of Object.entries(moduleConfig.repeatableSegments)) {
        if (seg.steps.includes(baseKey)) {
          const receiptConfig = moduleConfig.submission?.successScreen?.repeatableSegmentReceipts?.find(
            (r) => r.segmentKey === segKey
          );
          const segmentLabel = receiptConfig?.iterationLabel
            ? getLocalizedText(receiptConfig.iterationLabel, lang)
            : segKey.replace(/([A-Z])/g, " $1").trim();

          if (segKey === "applicants") {
            if (iteration === 0) {
              return getLocalizedText(currentField.label, lang);
            } else {
              return `Co-Applicant ${getLocalizedText(currentField.label, lang)}`;
            }
          } else {
            return `[${segmentLabel} #${iteration + 1}] ${getLocalizedText(currentField.label, lang)}`;
          }
        }
      }
    }
    return getLocalizedText(currentField.label, lang);
  }, [currentField, currentStepKey, moduleConfig, lang]);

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

  // Step Clamping
  useEffect(() => {
    if (activeSteps.length > 0 && currentStepIndex >= activeSteps.length) {
      setCurrentStepIndex(activeSteps.length - 1);
    }
  }, [activeSteps.length, currentStepIndex]);

  // Step Wiggle Counter
  useEffect(() => {
    const total = activeSteps.length;
    if (total === 0) return;

    if (prevTotalRef.current === 0) {
      prevTotalRef.current = total;
      setDisplayedTotal(total);
      return;
    }

    if (total !== prevTotalRef.current) {
      prevTotalRef.current = total;
      setIsWiggling(true);

      const updateTimeout = setTimeout(() => {
        setDisplayedTotal(total);
      }, 150);

      const resetTimeout = setTimeout(() => {
        setIsWiggling(false);
      }, 500);

      return () => {
        clearTimeout(updateTimeout);
        clearTimeout(resetTimeout);
      };
    }
  }, [activeSteps.length]);

  // Clear Stale Answers
  useEffect(() => {
    if (!moduleConfig) return;
    const keysToRemove: string[] = [];

    for (const [key, field] of Object.entries(moduleConfig.fields)) {
      if (
        field.visibleIf &&
        !evaluateVisibility(field.visibleIf, answers) &&
        userAnswers[key] !== undefined
      ) {
        keysToRemove.push(key);
      }
    }

    if (keysToRemove.length > 0) {
      setUserAnswers((prev) => {
        const next = { ...prev };
        keysToRemove.forEach((k) => delete next[k]);
        return next;
      });
    }
  }, [moduleConfig, answers, userAnswers]);

  // Notify Parent of State Change
  useEffect(() => {
    onStateChange?.({ activeModule, currentStepIndex, answers });
  }, [activeModule, currentStepIndex, answers, onStateChange]);

  // Handlers
  const handleModuleOpen = useCallback((moduleKey: string) => {
    setActiveModule(moduleKey);
    setUserAnswers({});
    setCurrentStepIndex(0);
    setErrorMsg(null);
    setFormStatus("editing");
    setReferenceId("");
  }, []);

  const handleSubmit = useCallback(async () => {
    setErrorMsg(null);
    setFormStatus("submitting");

    const cleanAnswers = { ...answers };
    delete cleanAnswers.__skippedUploads;

    let payload = cleanAnswers;
    if (moduleConfig?.submission.transformRule) {
      const transform = calculationsRegistry[moduleConfig.submission.transformRule];
      if (transform) payload = transform(cleanAnswers);
    }

    try {
      const outcome = normalizeSubmitResult(await onComplete?.(payload));
      if (!outcome.ok) {
        setErrorMsg(outcome.error);
        setFormStatus(skipReview ? "editing" : "reviewing");
        return;
      }
      setReferenceId(outcome.referenceId);
      setFormStatus("submitted");
    } catch (error: unknown) {
      setFormStatus(skipReview ? "editing" : "reviewing");
      setErrorMsg(extractErrorMessage(error));
    }
  }, [answers, moduleConfig, calculationsRegistry, onComplete, skipReview]);

  const handleNext = useCallback(() => {
    if (!currentField || !currentStepKey) return;
    setErrorMsg(null);

    const value = answers[currentStepKey];

    if (currentField.type === "numeric") {
      const num = parseFloat(value);
      if (isNaN(num) || num <= 0) {
        setErrorMsg(translations.validation.positiveNumber);
        return;
      }
    }

    if (currentField.type === "card") {
      const stripped = String(value ?? "").replace(/\s+/g, "");
      if (stripped.length === 0 || !/^\d+$/.test(stripped)) {
        setErrorMsg(translations.validation.invalidCardNumber);
        return;
      }
    }

    const { baseKey, iteration } = parseIteratedKey(currentStepKey);
    let validationConfig = currentField.validation;

    let segment = null;
    if (moduleConfig?.repeatableSegments) {
      for (const seg of Object.values(moduleConfig.repeatableSegments)) {
        if (seg.steps.includes(baseKey)) {
          segment = seg;
          break;
        }
      }
    }

    if (iteration > 0 && segment?.optionalForSubsequentIterations?.includes(baseKey)) {
      validationConfig = { ...validationConfig, required: false };
    }

    const error = validateField(
      validationConfig,
      value,
      validatorsRegistry,
      currentField.type,
      lang,
      translations
    );
    if (error) {
      setErrorMsg(error);
      return;
    }

    // Repeatable segment iteration data collection
    if (moduleConfig?.repeatableSegments) {
      for (const [segKey, seg] of Object.entries(moduleConfig.repeatableSegments)) {
        const segStepsInIter = activeSteps.filter((step) => {
          const parsed = parseIteratedKey(step);
          return parsed.iteration === iteration && seg.steps.includes(parsed.baseKey);
        });

        const lastActiveSegStep = segStepsInIter[segStepsInIter.length - 1];

        if (currentStepKey === lastActiveSegStep) {
          const iterationData: Record<string, any> = {};
          for (const stepKey of seg.steps) {
            const suffixedKey = iteration === 0 ? stepKey : `${stepKey}__iter_${iteration}`;
            if (answers[suffixedKey] !== undefined) {
              iterationData[stepKey] = answers[suffixedKey];
            }
          }

          setUserAnswers((prev) => {
            const existingIterations = prev[`__rs_${segKey}`] ?? [];
            const newIterations = [...existingIterations];

            if (iteration < newIterations.length) {
              newIterations[iteration] = iterationData;
            } else {
              newIterations.push(iterationData);
            }

            return { ...prev, [`__rs_${segKey}`]: newIterations };
          });
        }
      }
    }

    if (currentStepIndex < activeSteps.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    } else {
      if (skipReview) {
        if (skipTerms) {
          handleSubmit();
        } else {
          setShowTermsModal(true);
        }
      } else {
        setFormStatus("reviewing");
      }
    }
  }, [
    currentField,
    currentStepKey,
    answers,
    currentStepIndex,
    activeSteps,
    moduleConfig,
    validatorsRegistry,
    lang,
    translations,
    skipReview,
    skipTerms,
    handleSubmit,
  ]);

  const handleSaveAndReturn = useCallback(() => {
    if (!currentField || !currentStepKey) return;
    setErrorMsg(null);

    const value = answers[currentStepKey];

    if (currentField.type === "numeric") {
      const num = parseFloat(value);
      if (isNaN(num) || num <= 0) {
        setErrorMsg(translations.validation.positiveNumber);
        return;
      }
    }

    if (currentField.type === "card") {
      const stripped = String(value ?? "").replace(/\s+/g, "");
      if (stripped.length === 0 || !/^\d+$/.test(stripped)) {
        setErrorMsg(translations.validation.invalidCardNumber);
        return;
      }
    }

    const { baseKey, iteration } = parseIteratedKey(currentStepKey);
    let validationConfig = currentField.validation;

    let segment = null;
    if (moduleConfig?.repeatableSegments) {
      for (const seg of Object.values(moduleConfig.repeatableSegments)) {
        if (seg.steps.includes(baseKey)) {
          segment = seg;
          break;
        }
      }
    }

    if (iteration > 0 && segment?.optionalForSubsequentIterations?.includes(baseKey)) {
      validationConfig = { ...validationConfig, required: false };
    }

    const error = validateField(
      validationConfig,
      value,
      validatorsRegistry,
      currentField.type,
      lang,
      translations
    );
    if (error) {
      setErrorMsg(error);
      return;
    }

    if (moduleConfig?.repeatableSegments) {
      for (const [segKey, seg] of Object.entries(moduleConfig.repeatableSegments)) {
        const segStepsInIter = activeSteps.filter((step) => {
          const parsed = parseIteratedKey(step);
          return parsed.iteration === iteration && seg.steps.includes(parsed.baseKey);
        });

        const lastActiveSegStep = segStepsInIter[segStepsInIter.length - 1];

        if (currentStepKey === lastActiveSegStep) {
          const iterationData: Record<string, any> = {};
          for (const stepKey of seg.steps) {
            const suffixedKey = iteration === 0 ? stepKey : `${stepKey}__iter_${iteration}`;
            if (answers[suffixedKey] !== undefined) {
              iterationData[stepKey] = answers[suffixedKey];
            }
          }

          setUserAnswers((prev) => {
            const existingIterations = prev[`__rs_${segKey}`] ?? [];
            const newIterations = [...existingIterations];

            if (iteration < newIterations.length) {
              newIterations[iteration] = iterationData;
            } else {
              newIterations.push(iterationData);
            }

            return { ...prev, [`__rs_${segKey}`]: newIterations };
          });
        }
      }
    }

    setFormStatus("reviewing");
    setIsEditingFromReview(false);
  }, [
    currentField,
    currentStepKey,
    answers,
    activeSteps,
    moduleConfig,
    validatorsRegistry,
    lang,
    translations,
  ]);

  const handleEditField = useCallback(
    (stepKey: string) => {
      const idx = activeSteps.indexOf(stepKey);
      if (idx !== -1) {
        setCurrentStepIndex(idx);
        setIsEditingFromReview(true);
        setFormStatus("editing");
        setErrorMsg(null);
      }
    },
    [activeSteps]
  );

  const handleBack = useCallback(() => {
    setErrorMsg(null);
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  }, [currentStepIndex]);

  const handleAnswerChange = useCallback(
    (value: any) => {
      if (!currentStepKey) return;
      setUserAnswers((prev) => ({ ...prev, [currentStepKey]: value }));
      setErrorMsg(null);
    },
    [currentStepKey]
  );

  const handleUploadLater = useCallback(() => {
    if (!currentStepKey || currentField?.type !== "upload") return;
    const nextSkipped = [...skippedUploads, currentStepKey];
    setSkippedUploads(nextSkipped);
    setUserAnswers((prev) => ({
      ...prev,
      __skippedUploads: nextSkipped,
    }));
  }, [currentStepKey, currentField, skippedUploads]);

  const handleAutoAdvance = useCallback(() => {
    setTimeout(() => {
      setCurrentStepIndex((prev) => {
        const maxIndex = activeStepsRef.current.length - 1;
        return prev < maxIndex ? prev + 1 : prev;
      });
    }, 180);
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter") {
        if (currentField?.type === "dropdown") return;
        e.preventDefault();
        if (isEditingFromReview) {
          handleSaveAndReturn();
        } else {
          handleNext();
        }
      }
    },
    [currentField, handleNext, handleSaveAndReturn, isEditingFromReview]
  );

  const resolveLabel = useCallback(
    (key: string, value: any): string => {
      if (!moduleConfig) return String(value ?? "");
      const { baseKey } = parseIteratedKey(key);
      const field = moduleConfig.fields[baseKey];
      if (!field) return String(value ?? "");

      if (value && typeof value === "object" && "name" in value) {
        return value.name;
      }

      if (
        field.type === "dropdown" ||
        field.type === "choice" ||
        field.type === "tab"
      ) {
        const options = resolveOptions(field, schema.sharedOptions);
        const option = options.find((o) => o.value === value);
        return option ? getLocalizedText(option.label, lang) : String(value ?? "");
      }
      return String(value ?? "");
    },
    [moduleConfig, schema.sharedOptions, lang]
  );

  return {
    user,
    authLoading,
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
    moduleConfig,
    answers,
    currentStepKey,
    currentField,
    currentOptions,
    currentLabel,
    currentDescription,
    progressPercent,
    displayedTotal,
    isWiggling,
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
    handleKeyDown,
    resolveLabel,
  };
}
