"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useFormWizardCore = useFormWizardCore;
const react_1 = require("react");
const visibility_1 = require("./visibility");
const validation_1 = require("./validation");
const utils_1 = require("./utils");
const calculations_1 = require("./calculations");
function useFormWizardCore({ initialState, onStateChange, onComplete, schema, calculationsRegistry = {}, validatorsRegistry = {}, lang, skipReview = false, skipTerms = false, translations, initialModuleKey = null, dialogOnly = false, isModuleLocked = false, isModuleAccessLoading = false, }) {
    (0, utils_1.assertTranslations)(translations);
    const [activeModule, setActiveModule] = (0, react_1.useState)(() => {
        if (initialState?.activeModule && schema.modules[initialState.activeModule]) {
            return initialState.activeModule;
        }
        if (!isModuleAccessLoading &&
            !isModuleLocked &&
            initialModuleKey &&
            schema.modules[initialModuleKey]) {
            return initialModuleKey;
        }
        if (dialogOnly && !initialModuleKey && Object.keys(schema.modules).length === 1) {
            return Object.keys(schema.modules)[0];
        }
        return null;
    });
    const [userAnswers, setUserAnswers] = (0, react_1.useState)(() => {
        const initialMod = initialState?.activeModule && schema.modules[initialState.activeModule]
            ? initialState.activeModule
            : initialModuleKey && schema.modules[initialModuleKey]
                ? initialModuleKey
                : null;
        return (0, utils_1.normalizeAnswersForModule)(schema, initialMod, initialState?.answers ?? {});
    });
    const [skippedUploads, setSkippedUploads] = (0, react_1.useState)(() => {
        return initialState?.answers?.__skippedUploads ?? [];
    });
    const [currentStepIndex, setCurrentStepIndex] = (0, react_1.useState)(initialState?.currentStepIndex ?? 0);
    const [errorMsg, setErrorMsg] = (0, react_1.useState)(null);
    const [formStatus, setFormStatus] = (0, react_1.useState)("editing");
    const [isEditingFromReview, setIsEditingFromReview] = (0, react_1.useState)(false);
    const [referenceId, setReferenceId] = (0, react_1.useState)("");
    const [showTermsModal, setShowTermsModal] = (0, react_1.useState)(false);
    const [isSubmitting, setIsSubmitting] = (0, react_1.useState)(false);
    const isSubmittingRef = (0, react_1.useRef)(false);
    const isMountedRef = (0, react_1.useRef)(true);
    const autoAdvanceTimerRef = (0, react_1.useRef)(null);
    const lastAppliedInitialKeyRef = (0, react_1.useRef)(!isModuleAccessLoading &&
        !isModuleLocked &&
        initialModuleKey &&
        schema.modules[initialModuleKey]
        ? initialModuleKey
        : null);
    (0, react_1.useEffect)(() => {
        isMountedRef.current = true;
        return () => {
            isMountedRef.current = false;
            if (autoAdvanceTimerRef.current) {
                clearTimeout(autoAdvanceTimerRef.current);
            }
        };
    }, []);
    // Auto-open initialModuleKey once per key once access loading finishes and module is unlocked
    (0, react_1.useEffect)(() => {
        if (!initialModuleKey) {
            lastAppliedInitialKeyRef.current = null;
            return;
        }
        if (isModuleAccessLoading || isModuleLocked)
            return;
        if (!schema.modules[initialModuleKey])
            return;
        if (lastAppliedInitialKeyRef.current === initialModuleKey)
            return;
        lastAppliedInitialKeyRef.current = initialModuleKey;
        if (!activeModule) {
            setUserAnswers((prev) => (0, utils_1.normalizeAnswersForModule)(schema, initialModuleKey, prev));
            setActiveModule(initialModuleKey);
        }
    }, [
        initialModuleKey,
        isModuleAccessLoading,
        isModuleLocked,
        schema.modules,
        activeModule,
    ]);
    const moduleConfig = (0, react_1.useMemo)(() => {
        if (!activeModule || !schema.modules[activeModule])
            return null;
        return schema.modules[activeModule];
    }, [activeModule, schema.modules]);
    const calculatedValues = (0, react_1.useMemo)(() => {
        return (0, calculations_1.resolveCalculatedValues)(moduleConfig, userAnswers, calculationsRegistry);
    }, [moduleConfig, userAnswers, calculationsRegistry]);
    const resolvedDescriptions = (0, react_1.useMemo)(() => {
        return (0, calculations_1.resolveDescriptions)(moduleConfig, userAnswers, calculatedValues, calculationsRegistry);
    }, [moduleConfig, userAnswers, calculatedValues, calculationsRegistry]);
    const answers = (0, react_1.useMemo)(() => ({ ...userAnswers, ...calculatedValues }), [userAnswers, calculatedValues]);
    const baseSteps = (0, react_1.useMemo)(() => {
        if (!moduleConfig)
            return [];
        return (0, visibility_1.getActiveSteps)(moduleConfig, answers);
    }, [moduleConfig, answers]);
    const nonDeferredSteps = (0, react_1.useMemo)(() => {
        return baseSteps.filter((step) => !skippedUploads.includes(step));
    }, [baseSteps, skippedUploads]);
    const deferredSteps = (0, react_1.useMemo)(() => {
        return baseSteps.filter((step) => skippedUploads.includes(step));
    }, [baseSteps, skippedUploads]);
    const activeSteps = (0, react_1.useMemo)(() => {
        return [...nonDeferredSteps, ...deferredSteps];
    }, [nonDeferredSteps, deferredSteps]);
    const currentStepKey = activeSteps[currentStepIndex] ?? null;
    const { baseKey: currentBaseKey } = currentStepKey
        ? (0, visibility_1.parseIteratedKey)(currentStepKey)
        : { baseKey: null };
    const currentField = currentBaseKey && moduleConfig
        ? moduleConfig.fields[currentBaseKey]
        : null;
    const currentOptions = currentField
        ? (0, utils_1.resolveOptions)(currentField, schema.sharedOptions)
        : [];
    const currentLabel = (0, react_1.useMemo)(() => {
        return (0, visibility_1.formatStepLabel)(moduleConfig, currentStepKey, currentField, lang);
    }, [moduleConfig, currentStepKey, currentField, lang]);
    const currentDescription = currentBaseKey
        ? resolvedDescriptions[currentBaseKey] ??
            (typeof currentField?.description === "string"
                ? currentField.description
                : undefined)
        : undefined;
    const progressPercent = (0, react_1.useMemo)(() => {
        if (activeSteps.length === 0)
            return 0;
        return Math.round((currentStepIndex / activeSteps.length) * 100);
    }, [currentStepIndex, activeSteps.length]);
    (0, react_1.useEffect)(() => {
        if (activeSteps.length > 0 && currentStepIndex >= activeSteps.length) {
            setCurrentStepIndex(activeSteps.length - 1);
        }
    }, [activeSteps.length, currentStepIndex]);
    (0, react_1.useEffect)(() => {
        onStateChange?.({ activeModule, currentStepIndex, answers });
    }, [activeModule, currentStepIndex, answers, onStateChange]);
    const clearAutoAdvanceTimer = (0, react_1.useCallback)(() => {
        if (autoAdvanceTimerRef.current) {
            clearTimeout(autoAdvanceTimerRef.current);
            autoAdvanceTimerRef.current = null;
        }
    }, []);
    const handleModuleOpen = (0, react_1.useCallback)((moduleKey) => {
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
    }, [clearAutoAdvanceTimer]);
    const handleSubmit = (0, react_1.useCallback)(async () => {
        if (isSubmittingRef.current)
            return;
        isSubmittingRef.current = true;
        setIsSubmitting(true);
        setErrorMsg(null);
        setFormStatus("submitting");
        const cleanAnswers = (0, visibility_1.filterVisibleAnswers)(moduleConfig, answers);
        let payload = cleanAnswers;
        if (moduleConfig?.submission.transformRule) {
            const transform = calculationsRegistry[moduleConfig.submission.transformRule];
            if (transform)
                payload = transform(cleanAnswers);
        }
        try {
            const outcome = (0, utils_1.normalizeSubmitResult)(await onComplete?.(payload));
            if (!isMountedRef.current)
                return;
            if (!outcome.ok) {
                setErrorMsg(outcome.error);
                setFormStatus(skipReview ? "editing" : "reviewing");
                return;
            }
            setReferenceId(outcome.referenceId);
            setFormStatus("submitted");
        }
        catch (error) {
            if (!isMountedRef.current)
                return;
            setFormStatus(skipReview ? "editing" : "reviewing");
            setErrorMsg((0, utils_1.extractErrorMessage)(error, translations.submissionFailed));
        }
        finally {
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
    const syncRepeatableSegments = (0, react_1.useCallback)(() => {
        if (!moduleConfig?.repeatableSegments)
            return;
        const segData = (0, visibility_1.collectRepeatableSegmentData)(moduleConfig, answers, activeSteps);
        setUserAnswers((prev) => {
            const next = { ...prev };
            for (const segKey of Object.keys(moduleConfig.repeatableSegments)) {
                const rsKey = `__rs_${segKey}`;
                if (segData[rsKey]) {
                    next[rsKey] = segData[rsKey];
                }
                else {
                    delete next[rsKey];
                }
            }
            return next;
        });
    }, [moduleConfig, answers, activeSteps]);
    const handleNext = (0, react_1.useCallback)(() => {
        clearAutoAdvanceTimer();
        if (!currentField || !currentStepKey)
            return;
        setErrorMsg(null);
        const error = (0, validation_1.validateModuleStep)({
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
        }
        else if (skipReview) {
            if (skipTerms) {
                void handleSubmit();
            }
            else {
                setShowTermsModal(true);
            }
        }
        else {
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
    const handleSaveAndReturn = (0, react_1.useCallback)(() => {
        clearAutoAdvanceTimer();
        if (!currentField || !currentStepKey)
            return;
        setErrorMsg(null);
        const error = (0, validation_1.validateModuleStep)({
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
    const handleEditField = (0, react_1.useCallback)((stepKey) => {
        clearAutoAdvanceTimer();
        const idx = activeSteps.indexOf(stepKey);
        if (idx !== -1) {
            setCurrentStepIndex(idx);
            setIsEditingFromReview(true);
            setFormStatus("editing");
            setErrorMsg(null);
        }
    }, [clearAutoAdvanceTimer, activeSteps]);
    const handleBack = (0, react_1.useCallback)(() => {
        clearAutoAdvanceTimer();
        setErrorMsg(null);
        if (currentStepIndex > 0) {
            setCurrentStepIndex((prev) => prev - 1);
        }
    }, [clearAutoAdvanceTimer, currentStepIndex]);
    const handleAnswerChange = (0, react_1.useCallback)((value) => {
        if (!currentStepKey)
            return;
        const normalized = (0, utils_1.normalizeFieldValue)(currentField, value);
        setUserAnswers((prev) => ({ ...prev, [currentStepKey]: normalized }));
        setErrorMsg(null);
    }, [currentStepKey, currentField]);
    const handleUploadLater = (0, react_1.useCallback)(() => {
        clearAutoAdvanceTimer();
        if (!currentStepKey || currentField?.type !== "upload")
            return;
        if (currentStepIndex >= nonDeferredSteps.length ||
            currentStepIndex >= activeSteps.length - 1) {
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
    const advanceActionRef = (0, react_1.useRef)(() => { });
    advanceActionRef.current = isEditingFromReview ? handleSaveAndReturn : handleNext;
    const handleAutoAdvance = (0, react_1.useCallback)(() => {
        clearAutoAdvanceTimer();
        autoAdvanceTimerRef.current = setTimeout(() => {
            autoAdvanceTimerRef.current = null;
            advanceActionRef.current();
        }, 180);
    }, [clearAutoAdvanceTimer]);
    const resolveLabel = (0, react_1.useCallback)((key, value) => {
        return (0, visibility_1.resolveFieldDisplayLabel)(schema, moduleConfig, key, value, lang);
    }, [schema, moduleConfig, lang]);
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
//# sourceMappingURL=useFormWizardCore.js.map