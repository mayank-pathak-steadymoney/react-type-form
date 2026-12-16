"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FormStateMachine = void 0;
const visibility_1 = require("./visibility");
const validation_1 = require("./validation");
const utils_1 = require("./utils");
const calculations_1 = require("./calculations");
const schema_1 = require("./schema");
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
    isSubmitting;
    onStateChange;
    onComplete;
    constructor(options) {
        (0, utils_1.assertTranslations)(options.translations);
        this.schema = (0, schema_1.filterSchemaByRequestedFields)(options.schema, options.requestedFields);
        this.calculationsRegistry = options.calculationsRegistry || {};
        this.validatorsRegistry = options.validatorsRegistry || {};
        this.lang = options.lang;
        this.skipReview = Boolean(options.skipReview);
        this.skipTerms = Boolean(options.skipTerms);
        this.translations = options.translations;
        this.onStateChange = options.onStateChange;
        this.onComplete = options.onComplete;
        this.activeModule = options.initialState?.activeModule ?? null;
        this.userAnswers = (0, utils_1.normalizeAnswersForModule)(this.schema, this.activeModule, options.initialState?.answers ?? {});
        this.skippedUploads =
            options.initialState?.answers?.__skippedUploads ?? [];
        this.currentStepIndex = options.initialState?.currentStepIndex ?? 0;
        this.errorMsg = null;
        this.formStatus = "editing";
        this.isEditingFromReview = false;
        this.referenceId = "";
        this.showTermsModal = false;
        this.isSubmitting = false;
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
        return (0, visibility_1.formatStepLabel)(this.moduleConfig, this.currentStepKey, this.currentField, this.lang);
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
        this.isSubmitting = false;
        this.notifyStateChange();
    }
    closeModule() {
        this.activeModule = null;
        this.notifyStateChange();
    }
    setAnswer(value) {
        if (!this.currentStepKey)
            return;
        const normalized = (0, utils_1.normalizeFieldValue)(this.currentField, value);
        this.userAnswers = { ...this.userAnswers, [this.currentStepKey]: normalized };
        this.errorMsg = null;
        this.notifyStateChange();
    }
    uploadLater() {
        if (!this.currentStepKey || this.currentField?.type !== "upload")
            return;
        if (this.currentStepIndex >= this.nonDeferredSteps.length ||
            this.currentStepIndex >= this.activeSteps.length - 1) {
            return;
        }
        const nextSkipped = this.skippedUploads.includes(this.currentStepKey)
            ? this.skippedUploads
            : [...this.skippedUploads, this.currentStepKey];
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
        const error = (0, validation_1.validateModuleStep)({
            moduleConfig: this.moduleConfig,
            stepKey: this.currentStepKey,
            field: this.currentField,
            value,
            validatorsRegistry: this.validatorsRegistry,
            lang: this.lang,
            translations: this.translations,
        });
        if (error) {
            this.errorMsg = error;
            return false;
        }
        return true;
    }
    syncRepeatableSegments() {
        if (!this.moduleConfig?.repeatableSegments)
            return;
        const segData = (0, visibility_1.collectRepeatableSegmentData)(this.moduleConfig, this.answers, this.activeSteps);
        const nextAnswers = { ...this.userAnswers };
        for (const segKey of Object.keys(this.moduleConfig.repeatableSegments)) {
            const rsKey = `__rs_${segKey}`;
            if (segData[rsKey]) {
                nextAnswers[rsKey] = segData[rsKey];
            }
            else {
                delete nextAnswers[rsKey];
            }
        }
        this.userAnswers = nextAnswers;
    }
    handleNext() {
        if (!this.validateCurrentStep())
            return false;
        if (!this.currentStepKey)
            return false;
        this.syncRepeatableSegments();
        if (this.currentStepIndex < this.activeSteps.length - 1) {
            this.currentStepIndex += 1;
            this.notifyStateChange();
        }
        else if (this.skipReview) {
            if (this.skipTerms) {
                void this.submit();
            }
            else {
                this.showTermsModal = true;
                this.notifyStateChange();
            }
        }
        else {
            this.formStatus = "reviewing";
            this.notifyStateChange();
        }
        return true;
    }
    saveAndReturn() {
        if (!this.validateCurrentStep())
            return false;
        if (!this.currentStepKey)
            return false;
        this.syncRepeatableSegments();
        this.formStatus = "reviewing";
        this.isEditingFromReview = false;
        this.notifyStateChange();
        return true;
    }
    async submit() {
        if (this.isSubmitting)
            return;
        this.isSubmitting = true;
        this.errorMsg = null;
        this.formStatus = "submitting";
        this.notifyStateChange();
        const cleanAnswers = (0, visibility_1.filterVisibleAnswers)(this.moduleConfig, this.answers);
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
                return;
            }
            this.referenceId = outcome.referenceId;
            this.formStatus = "submitted";
        }
        catch (error) {
            this.formStatus = this.skipReview ? "editing" : "reviewing";
            this.errorMsg = (0, utils_1.extractErrorMessage)(error, this.translations.submissionFailed);
        }
        finally {
            this.isSubmitting = false;
            this.notifyStateChange();
        }
    }
    resolveLabel(key, value) {
        return (0, visibility_1.resolveFieldDisplayLabel)(this.schema, this.moduleConfig, key, value, this.lang);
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