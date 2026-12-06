"use strict";
"use client";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useFormWizard = useFormWizard;
const react_1 = require("react");
const visibility_1 = require("../../core/visibility");
const validation_1 = require("../../core/validation");
const utils_1 = require("../../core/utils");
const calculations_1 = require("../../core/calculations");
function useFormWizard({ initialState, onStateChange, onComplete, schema, calculationsRegistry = {}, validatorsRegistry = {}, lang, skipReview = false, skipTerms = false, translations, user, authLoading = false, initialModuleKey = null, }) {
    (0, utils_1.assertTranslations)(translations);
    const [activeModule, setActiveModule] = (0, react_1.useState)(initialState?.activeModule ?? null);
    const [userAnswers, setUserAnswers] = (0, react_1.useState)(initialState?.answers ?? {});
    const [skippedUploads, setSkippedUploads] = (0, react_1.useState)(() => {
        return initialState?.answers?.__skippedUploads ?? [];
    });
    const [currentStepIndex, setCurrentStepIndex] = (0, react_1.useState)(initialState?.currentStepIndex ?? 0);
    const [errorMsg, setErrorMsg] = (0, react_1.useState)(null);
    const [formStatus, setFormStatus] = (0, react_1.useState)("editing");
    const [isEditingFromReview, setIsEditingFromReview] = (0, react_1.useState)(false);
    const [referenceId, setReferenceId] = (0, react_1.useState)("");
    const [displayedTotal, setDisplayedTotal] = (0, react_1.useState)(0);
    const [isWiggling, setIsWiggling] = (0, react_1.useState)(false);
    const [showTermsModal, setShowTermsModal] = (0, react_1.useState)(false);
    const prevTotalRef = (0, react_1.useRef)(0);
    // Sync initial module if provided
    (0, react_1.useEffect)(() => {
        if (authLoading)
            return;
        if (initialModuleKey && user && !activeModule) {
            setActiveModule(initialModuleKey);
        }
    }, [initialModuleKey, user, authLoading, activeModule]);
    // Derived: Module Configuration
    const moduleConfig = (0, react_1.useMemo)(() => {
        if (!activeModule || !schema.modules[activeModule])
            return null;
        return schema.modules[activeModule];
    }, [activeModule, schema.modules]);
    // Derived: Calculations
    const calculatedValues = (0, react_1.useMemo)(() => {
        return (0, calculations_1.resolveCalculatedValues)(moduleConfig, userAnswers, calculationsRegistry);
    }, [moduleConfig, userAnswers, calculationsRegistry]);
    // Derived: Dynamic Descriptions
    const resolvedDescriptions = (0, react_1.useMemo)(() => {
        return (0, calculations_1.resolveDescriptions)(moduleConfig, userAnswers, calculatedValues, calculationsRegistry);
    }, [moduleConfig, userAnswers, calculatedValues, calculationsRegistry]);
    // Derived: Combined Answers
    const answers = (0, react_1.useMemo)(() => ({ ...userAnswers, ...calculatedValues }), [userAnswers, calculatedValues]);
    // Derived: Step Pipeline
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
    const activeStepsRef = (0, react_1.useRef)(activeSteps);
    activeStepsRef.current = activeSteps;
    // Derived: Current Step Details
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
        if (!currentField || !currentStepKey)
            return "";
        const { baseKey, iteration } = (0, visibility_1.parseIteratedKey)(currentStepKey);
        if (moduleConfig?.repeatableSegments) {
            for (const [segKey, seg] of Object.entries(moduleConfig.repeatableSegments)) {
                if (seg.steps.includes(baseKey)) {
                    const receiptConfig = moduleConfig.submission?.successScreen?.repeatableSegmentReceipts?.find((r) => r.segmentKey === segKey);
                    const segmentLabel = receiptConfig?.iterationLabel
                        ? (0, utils_1.getLocalizedText)(receiptConfig.iterationLabel, lang)
                        : segKey.replace(/([A-Z])/g, " $1").trim();
                    if (segKey === "applicants") {
                        if (iteration === 0) {
                            return (0, utils_1.getLocalizedText)(currentField.label, lang);
                        }
                        else {
                            return `Co-Applicant ${(0, utils_1.getLocalizedText)(currentField.label, lang)}`;
                        }
                    }
                    else {
                        return `[${segmentLabel} #${iteration + 1}] ${(0, utils_1.getLocalizedText)(currentField.label, lang)}`;
                    }
                }
            }
        }
        return (0, utils_1.getLocalizedText)(currentField.label, lang);
    }, [currentField, currentStepKey, moduleConfig, lang]);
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
    // Step Clamping
    (0, react_1.useEffect)(() => {
        if (activeSteps.length > 0 && currentStepIndex >= activeSteps.length) {
            setCurrentStepIndex(activeSteps.length - 1);
        }
    }, [activeSteps.length, currentStepIndex]);
    // Step Wiggle Counter
    (0, react_1.useEffect)(() => {
        const total = activeSteps.length;
        if (total === 0)
            return;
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
    (0, react_1.useEffect)(() => {
        if (!moduleConfig)
            return;
        const keysToRemove = [];
        for (const [key, field] of Object.entries(moduleConfig.fields)) {
            if (field.visibleIf &&
                !(0, visibility_1.evaluateVisibility)(field.visibleIf, answers) &&
                userAnswers[key] !== undefined) {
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
    (0, react_1.useEffect)(() => {
        onStateChange?.({ activeModule, currentStepIndex, answers });
    }, [activeModule, currentStepIndex, answers, onStateChange]);
    // Handlers
    const handleModuleOpen = (0, react_1.useCallback)((moduleKey) => {
        setActiveModule(moduleKey);
        setUserAnswers({});
        setCurrentStepIndex(0);
        setErrorMsg(null);
        setFormStatus("editing");
        setReferenceId("");
    }, []);
    const handleSubmit = (0, react_1.useCallback)(async () => {
        setErrorMsg(null);
        setFormStatus("submitting");
        const cleanAnswers = { ...answers };
        delete cleanAnswers.__skippedUploads;
        let payload = cleanAnswers;
        if (moduleConfig?.submission.transformRule) {
            const transform = calculationsRegistry[moduleConfig.submission.transformRule];
            if (transform)
                payload = transform(cleanAnswers);
        }
        try {
            const outcome = (0, utils_1.normalizeSubmitResult)(await onComplete?.(payload));
            if (!outcome.ok) {
                setErrorMsg(outcome.error);
                setFormStatus(skipReview ? "editing" : "reviewing");
                return;
            }
            setReferenceId(outcome.referenceId);
            setFormStatus("submitted");
        }
        catch (error) {
            setFormStatus(skipReview ? "editing" : "reviewing");
            setErrorMsg((0, utils_1.extractErrorMessage)(error));
        }
    }, [answers, moduleConfig, calculationsRegistry, onComplete, skipReview]);
    const handleNext = (0, react_1.useCallback)(() => {
        if (!currentField || !currentStepKey)
            return;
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
        const { baseKey, iteration } = (0, visibility_1.parseIteratedKey)(currentStepKey);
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
        const error = (0, validation_1.validateField)(validationConfig, value, validatorsRegistry, currentField.type, lang, translations);
        if (error) {
            setErrorMsg(error);
            return;
        }
        // Repeatable segment iteration data collection
        if (moduleConfig?.repeatableSegments) {
            for (const [segKey, seg] of Object.entries(moduleConfig.repeatableSegments)) {
                const segStepsInIter = activeSteps.filter((step) => {
                    const parsed = (0, visibility_1.parseIteratedKey)(step);
                    return parsed.iteration === iteration && seg.steps.includes(parsed.baseKey);
                });
                const lastActiveSegStep = segStepsInIter[segStepsInIter.length - 1];
                if (currentStepKey === lastActiveSegStep) {
                    const iterationData = {};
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
                        }
                        else {
                            newIterations.push(iterationData);
                        }
                        return { ...prev, [`__rs_${segKey}`]: newIterations };
                    });
                }
            }
        }
        if (currentStepIndex < activeSteps.length - 1) {
            setCurrentStepIndex((prev) => prev + 1);
        }
        else {
            if (skipReview) {
                if (skipTerms) {
                    handleSubmit();
                }
                else {
                    setShowTermsModal(true);
                }
            }
            else {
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
    const handleSaveAndReturn = (0, react_1.useCallback)(() => {
        if (!currentField || !currentStepKey)
            return;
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
        const { baseKey, iteration } = (0, visibility_1.parseIteratedKey)(currentStepKey);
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
        const error = (0, validation_1.validateField)(validationConfig, value, validatorsRegistry, currentField.type, lang, translations);
        if (error) {
            setErrorMsg(error);
            return;
        }
        if (moduleConfig?.repeatableSegments) {
            for (const [segKey, seg] of Object.entries(moduleConfig.repeatableSegments)) {
                const segStepsInIter = activeSteps.filter((step) => {
                    const parsed = (0, visibility_1.parseIteratedKey)(step);
                    return parsed.iteration === iteration && seg.steps.includes(parsed.baseKey);
                });
                const lastActiveSegStep = segStepsInIter[segStepsInIter.length - 1];
                if (currentStepKey === lastActiveSegStep) {
                    const iterationData = {};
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
                        }
                        else {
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
    const handleEditField = (0, react_1.useCallback)((stepKey) => {
        const idx = activeSteps.indexOf(stepKey);
        if (idx !== -1) {
            setCurrentStepIndex(idx);
            setIsEditingFromReview(true);
            setFormStatus("editing");
            setErrorMsg(null);
        }
    }, [activeSteps]);
    const handleBack = (0, react_1.useCallback)(() => {
        setErrorMsg(null);
        if (currentStepIndex > 0) {
            setCurrentStepIndex((prev) => prev - 1);
        }
    }, [currentStepIndex]);
    const handleAnswerChange = (0, react_1.useCallback)((value) => {
        if (!currentStepKey)
            return;
        setUserAnswers((prev) => ({ ...prev, [currentStepKey]: value }));
        setErrorMsg(null);
    }, [currentStepKey]);
    const handleUploadLater = (0, react_1.useCallback)(() => {
        if (!currentStepKey || currentField?.type !== "upload")
            return;
        const nextSkipped = [...skippedUploads, currentStepKey];
        setSkippedUploads(nextSkipped);
        setUserAnswers((prev) => ({
            ...prev,
            __skippedUploads: nextSkipped,
        }));
    }, [currentStepKey, currentField, skippedUploads]);
    const handleAutoAdvance = (0, react_1.useCallback)(() => {
        setTimeout(() => {
            setCurrentStepIndex((prev) => {
                const maxIndex = activeStepsRef.current.length - 1;
                return prev < maxIndex ? prev + 1 : prev;
            });
        }, 180);
    }, []);
    const handleKeyDown = (0, react_1.useCallback)((e) => {
        if (e.key === "Enter") {
            if (currentField?.type === "dropdown")
                return;
            e.preventDefault();
            if (isEditingFromReview) {
                handleSaveAndReturn();
            }
            else {
                handleNext();
            }
        }
    }, [currentField, handleNext, handleSaveAndReturn, isEditingFromReview]);
    const resolveLabel = (0, react_1.useCallback)((key, value) => {
        if (!moduleConfig)
            return String(value ?? "");
        const { baseKey } = (0, visibility_1.parseIteratedKey)(key);
        const field = moduleConfig.fields[baseKey];
        if (!field)
            return String(value ?? "");
        if (value && typeof value === "object" && "name" in value) {
            return value.name;
        }
        if (field.type === "dropdown" ||
            field.type === "choice" ||
            field.type === "tab") {
            const options = (0, utils_1.resolveOptions)(field, schema.sharedOptions);
            const option = options.find((o) => o.value === value);
            return option ? (0, utils_1.getLocalizedText)(option.label, lang) : String(value ?? "");
        }
        return String(value ?? "");
    }, [moduleConfig, schema.sharedOptions, lang]);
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
//# sourceMappingURL=useFormWizard.js.map