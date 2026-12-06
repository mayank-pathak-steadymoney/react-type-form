"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FormStateMachine = void 0;
const visibility_1 = require("./visibility");
const validation_1 = require("./validation");
const utils_1 = require("./utils");
const calculations_1 = require("./calculations");
class FormStateMachine {
    schema;
    calculationsRegistry;
    validatorsRegistry;
    lang;
    skipReview;
    skipTerms;
    translations;
    activeModule;
    userAnswers;
    skippedUploads;
    currentStepIndex;
    errorMsg;
    formStatus;
    isEditingFromReview;
    referenceId;
    showTermsModal;
    onStateChange;
    onComplete;
    constructor(options) {
        (0, utils_1.assertTranslations)(options.translations);
        this.schema = options.schema;
        this.calculationsRegistry = options.calculationsRegistry || {};
        this.validatorsRegistry = options.validatorsRegistry || {};
        this.lang = options.lang;
        this.skipReview = Boolean(options.skipReview);
        this.skipTerms = Boolean(options.skipTerms);
        this.translations = options.translations;
        this.onStateChange = options.onStateChange;
        this.onComplete = options.onComplete;
        this.activeModule = options.initialState?.activeModule ?? null;
        this.userAnswers = options.initialState?.answers ?? {};
        this.skippedUploads = options.initialState?.answers?.__skippedUploads ?? [];
        this.currentStepIndex = options.initialState?.currentStepIndex ?? 0;
        this.errorMsg = null;
        this.formStatus = "editing";
        this.isEditingFromReview = false;
        this.referenceId = "";
        this.showTermsModal = false;
    }
    // ── Derived Properties ───────────────────────────────────────────────────
    get moduleConfig() {
        if (!this.activeModule || !this.schema.modules[this.activeModule])
            return null;
        return this.schema.modules[this.activeModule];
    }
    get calculatedValues() {
        return (0, calculations_1.resolveCalculatedValues)(this.moduleConfig, this.userAnswers, this.calculationsRegistry);
    }
    get resolvedDescriptions() {
        return (0, calculations_1.resolveDescriptions)(this.moduleConfig, this.userAnswers, this.calculatedValues, this.calculationsRegistry);
    }
    get answers() {
        return { ...this.userAnswers, ...this.calculatedValues };
    }
    get baseSteps() {
        if (!this.moduleConfig)
            return [];
        return (0, visibility_1.getActiveSteps)(this.moduleConfig, this.answers);
    }
    get nonDeferredSteps() {
        return this.baseSteps.filter((step) => !this.skippedUploads.includes(step));
    }
    get deferredSteps() {
        return this.baseSteps.filter((step) => this.skippedUploads.includes(step));
    }
    get activeSteps() {
        return [...this.nonDeferredSteps, ...this.deferredSteps];
    }
    get currentStepKey() {
        return this.activeSteps[this.currentStepIndex] ?? null;
    }
    get currentBaseKey() {
        if (!this.currentStepKey)
            return null;
        return (0, visibility_1.parseIteratedKey)(this.currentStepKey).baseKey;
    }
    get currentIteration() {
        if (!this.currentStepKey)
            return 0;
        return (0, visibility_1.parseIteratedKey)(this.currentStepKey).iteration;
    }
    get currentField() {
        if (!this.currentBaseKey || !this.moduleConfig)
            return null;
        return this.moduleConfig.fields[this.currentBaseKey] || null;
    }
    get currentOptions() {
        if (!this.currentField)
            return [];
        return (0, utils_1.resolveOptions)(this.currentField, this.schema.sharedOptions);
    }
    get currentLabel() {
        if (!this.currentField || !this.currentStepKey)
            return "";
        const { baseKey, iteration } = (0, visibility_1.parseIteratedKey)(this.currentStepKey);
        if (this.moduleConfig?.repeatableSegments) {
            for (const [segKey, seg] of Object.entries(this.moduleConfig.repeatableSegments)) {
                if (seg.steps.includes(baseKey)) {
                    const receiptConfig = this.moduleConfig.submission?.successScreen?.repeatableSegmentReceipts?.find((r) => r.segmentKey === segKey);
                    const segmentLabel = receiptConfig?.iterationLabel
                        ? (0, utils_1.getLocalizedText)(receiptConfig.iterationLabel, this.lang)
                        : segKey.replace(/([A-Z])/g, " $1").trim();
                    if (segKey === "applicants") {
                        if (iteration === 0) {
                            return (0, utils_1.getLocalizedText)(this.currentField.label, this.lang);
                        }
                        else {
                            return `Co-Applicant ${(0, utils_1.getLocalizedText)(this.currentField.label, this.lang)}`;
                        }
                    }
                    else {
                        return `[${segmentLabel} #${iteration + 1}] ${(0, utils_1.getLocalizedText)(this.currentField.label, this.lang)}`;
                    }
                }
            }
        }
        return (0, utils_1.getLocalizedText)(this.currentField.label, this.lang);
    }
    get currentDescription() {
        if (!this.currentBaseKey)
            return undefined;
        return (this.resolvedDescriptions[this.currentBaseKey] ??
            (typeof this.currentField?.description === "string"
                ? this.currentField.description
                : undefined));
    }
    get progressPercent() {
        if (this.activeSteps.length === 0)
            return 0;
        return Math.round((this.currentStepIndex / this.activeSteps.length) * 100);
    }
    // ── Actions ──────────────────────────────────────────────────────────────
    openModule(moduleKey) {
        this.activeModule = moduleKey;
        this.userAnswers = {};
        this.skippedUploads = [];
        this.currentStepIndex = 0;
        this.errorMsg = null;
        this.formStatus = "editing";
        this.referenceId = "";
        this.isEditingFromReview = false;
        this.showTermsModal = false;
        this.notifyStateChange();
    }
    closeModule() {
        this.activeModule = null;
        this.notifyStateChange();
    }
    setAnswer(value) {
        if (!this.currentStepKey)
            return;
        this.userAnswers = { ...this.userAnswers, [this.currentStepKey]: value };
        this.errorMsg = null;
        this.cleanStaleAnswers();
        this.notifyStateChange();
    }
    uploadLater() {
        if (!this.currentStepKey || this.currentField?.type !== "upload")
            return;
        const nextSkipped = [...this.skippedUploads, this.currentStepKey];
        this.skippedUploads = nextSkipped;
        this.userAnswers = {
            ...this.userAnswers,
            __skippedUploads: nextSkipped,
        };
        this.notifyStateChange();
    }
    back() {
        this.errorMsg = null;
        if (this.currentStepIndex > 0) {
            this.currentStepIndex -= 1;
            this.notifyStateChange();
        }
    }
    editField(stepKey) {
        const idx = this.activeSteps.indexOf(stepKey);
        if (idx !== -1) {
            this.currentStepIndex = idx;
            this.isEditingFromReview = true;
            this.formStatus = "editing";
            this.errorMsg = null;
            this.notifyStateChange();
        }
    }
    cancelEdit() {
        this.errorMsg = null;
        this.formStatus = "reviewing";
        this.isEditingFromReview = false;
        this.notifyStateChange();
    }
    validateCurrentStep() {
        if (!this.currentField || !this.currentStepKey)
            return false;
        this.errorMsg = null;
        const value = this.answers[this.currentStepKey];
        if (this.currentField.type === "numeric") {
            const num = parseFloat(value);
            if (isNaN(num) || num <= 0) {
                this.errorMsg = this.translations.validation.positiveNumber;
                return false;
            }
        }
        if (this.currentField.type === "card") {
            const stripped = String(value ?? "").replace(/\s+/g, "");
            if (stripped.length === 0 || !/^\d+$/.test(stripped)) {
                this.errorMsg = this.translations.validation.invalidCardNumber;
                return false;
            }
        }
        const { baseKey, iteration } = (0, visibility_1.parseIteratedKey)(this.currentStepKey);
        let validationConfig = this.currentField.validation;
        let segment = null;
        if (this.moduleConfig?.repeatableSegments) {
            for (const seg of Object.values(this.moduleConfig.repeatableSegments)) {
                if (seg.steps.includes(baseKey)) {
                    segment = seg;
                    break;
                }
            }
        }
        if (iteration > 0 && segment?.optionalForSubsequentIterations?.includes(baseKey)) {
            validationConfig = { ...validationConfig, required: false };
        }
        const error = (0, validation_1.validateField)(validationConfig, value, this.validatorsRegistry, this.currentField.type, this.lang, this.translations);
        if (error) {
            this.errorMsg = error;
            return false;
        }
        return true;
    }
    handleNext() {
        if (!this.validateCurrentStep())
            return false;
        if (!this.currentStepKey)
            return false;
        const { iteration } = (0, visibility_1.parseIteratedKey)(this.currentStepKey);
        // Repeatable Segment collection
        if (this.moduleConfig?.repeatableSegments) {
            for (const [segKey, seg] of Object.entries(this.moduleConfig.repeatableSegments)) {
                const segStepsInIter = this.activeSteps.filter((step) => {
                    const parsed = (0, visibility_1.parseIteratedKey)(step);
                    return parsed.iteration === iteration && seg.steps.includes(parsed.baseKey);
                });
                const lastActiveSegStep = segStepsInIter[segStepsInIter.length - 1];
                if (this.currentStepKey === lastActiveSegStep) {
                    const iterationData = {};
                    for (const stepKey of seg.steps) {
                        const suffixedKey = iteration === 0 ? stepKey : `${stepKey}__iter_${iteration}`;
                        if (this.answers[suffixedKey] !== undefined) {
                            iterationData[stepKey] = this.answers[suffixedKey];
                        }
                    }
                    const existingIterations = this.userAnswers[`__rs_${segKey}`] ?? [];
                    const newIterations = [...existingIterations];
                    if (iteration < newIterations.length) {
                        newIterations[iteration] = iterationData;
                    }
                    else {
                        newIterations.push(iterationData);
                    }
                    this.userAnswers = {
                        ...this.userAnswers,
                        [`__rs_${segKey}`]: newIterations,
                    };
                }
            }
        }
        if (this.currentStepIndex < this.activeSteps.length - 1) {
            this.currentStepIndex += 1;
        }
        else {
            if (this.skipReview) {
                if (this.skipTerms) {
                    this.submit();
                }
                else {
                    this.showTermsModal = true;
                }
            }
            else {
                this.formStatus = "reviewing";
            }
        }
        this.notifyStateChange();
        return true;
    }
    saveAndReturn() {
        if (!this.validateCurrentStep())
            return false;
        if (!this.currentStepKey)
            return false;
        const { iteration } = (0, visibility_1.parseIteratedKey)(this.currentStepKey);
        if (this.moduleConfig?.repeatableSegments) {
            for (const [segKey, seg] of Object.entries(this.moduleConfig.repeatableSegments)) {
                const segStepsInIter = this.activeSteps.filter((step) => {
                    const parsed = (0, visibility_1.parseIteratedKey)(step);
                    return parsed.iteration === iteration && seg.steps.includes(parsed.baseKey);
                });
                const lastActiveSegStep = segStepsInIter[segStepsInIter.length - 1];
                if (this.currentStepKey === lastActiveSegStep) {
                    const iterationData = {};
                    for (const stepKey of seg.steps) {
                        const suffixedKey = iteration === 0 ? stepKey : `${stepKey}__iter_${iteration}`;
                        if (this.answers[suffixedKey] !== undefined) {
                            iterationData[stepKey] = this.answers[suffixedKey];
                        }
                    }
                    const existingIterations = this.userAnswers[`__rs_${segKey}`] ?? [];
                    const newIterations = [...existingIterations];
                    if (iteration < newIterations.length) {
                        newIterations[iteration] = iterationData;
                    }
                    else {
                        newIterations.push(iterationData);
                    }
                    this.userAnswers = {
                        ...this.userAnswers,
                        [`__rs_${segKey}`]: newIterations,
                    };
                }
            }
        }
        this.formStatus = "reviewing";
        this.isEditingFromReview = false;
        this.notifyStateChange();
        return true;
    }
    async submit() {
        this.errorMsg = null;
        this.formStatus = "submitting";
        this.notifyStateChange();
        const cleanAnswers = { ...this.answers };
        delete cleanAnswers.__skippedUploads;
        let payload = cleanAnswers;
        if (this.moduleConfig?.submission.transformRule) {
            const transform = this.calculationsRegistry[this.moduleConfig.submission.transformRule];
            if (transform)
                payload = transform(cleanAnswers);
        }
        try {
            const outcome = (0, utils_1.normalizeSubmitResult)(await this.onComplete?.(payload));
            if (!outcome.ok) {
                this.errorMsg = outcome.error;
                this.formStatus = this.skipReview ? "editing" : "reviewing";
                this.notifyStateChange();
                return;
            }
            this.referenceId = outcome.referenceId;
            this.formStatus = "submitted";
            this.notifyStateChange();
        }
        catch (error) {
            this.formStatus = this.skipReview ? "editing" : "reviewing";
            this.errorMsg = (0, utils_1.extractErrorMessage)(error);
            this.notifyStateChange();
        }
    }
    resolveLabel(key, value) {
        if (!this.moduleConfig)
            return String(value ?? "");
        const { baseKey } = (0, visibility_1.parseIteratedKey)(key);
        const field = this.moduleConfig.fields[baseKey];
        if (!field)
            return String(value ?? "");
        if (value && typeof value === "object" && "name" in value) {
            return value.name;
        }
        if (field.type === "dropdown" ||
            field.type === "choice" ||
            field.type === "tab") {
            const options = (0, utils_1.resolveOptions)(field, this.schema.sharedOptions);
            const option = options.find((o) => o.value === value);
            return option ? (0, utils_1.getLocalizedText)(option.label, this.lang) : String(value ?? "");
        }
        return String(value ?? "");
    }
    cleanStaleAnswers() {
        if (!this.moduleConfig)
            return;
        const keysToRemove = [];
        for (const [key, field] of Object.entries(this.moduleConfig.fields)) {
            if (field.visibleIf &&
                !(0, visibility_1.evaluateVisibility)(field.visibleIf, this.answers) &&
                this.userAnswers[key] !== undefined) {
                keysToRemove.push(key);
            }
        }
        if (keysToRemove.length > 0) {
            const next = { ...this.userAnswers };
            keysToRemove.forEach((k) => delete next[k]);
            this.userAnswers = next;
        }
    }
    notifyStateChange() {
        this.onStateChange?.({
            activeModule: this.activeModule,
            currentStepIndex: this.currentStepIndex,
            answers: this.answers,
        });
    }
}
exports.FormStateMachine = FormStateMachine;
//# sourceMappingURL=stateMachine.js.map