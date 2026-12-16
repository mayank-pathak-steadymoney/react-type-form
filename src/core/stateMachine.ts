import type {
  SchemaConfig,
  ModuleConfig,
  FieldConfig,
  OptionConfig,
  FormEngineProps,
  SerializableFormState,
  CalculationFunction,
  Locale,
  TypeformTranslations,
} from "./types";
import {
  getActiveSteps,
  parseIteratedKey,
  filterVisibleAnswers,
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
import { filterSchemaByRequestedFields } from "./schema";

export interface FormStateMachineOptions {
  initialState?: SerializableFormState;
  schema: SchemaConfig;
  requestedFields?: string[];
  calculationsRegistry?: Record<string, CalculationFunction>;
  validatorsRegistry?: Record<string, (value: any) => boolean>;
  lang: Locale;
  skipReview?: boolean;
  skipTerms?: boolean;
  onStateChange?: (state: SerializableFormState) => void;
  onComplete?: FormEngineProps["onComplete"];
  translations: TypeformTranslations;
}

export type FormStatus = "editing" | "reviewing" | "submitting" | "submitted";

export class FormStateMachine {
  public schema: SchemaConfig;
  public calculationsRegistry: Record<string, CalculationFunction>;
  public validatorsRegistry: Record<string, (value: any) => boolean>;
  public lang: Locale;
  public skipReview: boolean;
  public skipTerms: boolean;
  public translations: TypeformTranslations;

  public activeModule: string | null;
  public userAnswers: Record<string, any>;
  public skippedUploads: string[];
  public currentStepIndex: number;
  public errorMsg: string | null;
  public formStatus: FormStatus;
  public isEditingFromReview: boolean;
  public referenceId: string;
  public showTermsModal: boolean;
  public isSubmitting: boolean;

  private onStateChange?: (state: SerializableFormState) => void;
  private onComplete?: FormEngineProps["onComplete"];

  constructor(options: FormStateMachineOptions) {
    assertTranslations(options.translations);
    this.schema = filterSchemaByRequestedFields(
      options.schema,
      options.requestedFields
    );
    this.calculationsRegistry = options.calculationsRegistry || {};
    this.validatorsRegistry = options.validatorsRegistry || {};
    this.lang = options.lang;
    this.skipReview = Boolean(options.skipReview);
    this.skipTerms = Boolean(options.skipTerms);
    this.translations = options.translations;
    this.onStateChange = options.onStateChange;
    this.onComplete = options.onComplete;

    this.activeModule = options.initialState?.activeModule ?? null;
    this.userAnswers = normalizeAnswersForModule(
      this.schema,
      this.activeModule,
      options.initialState?.answers ?? {}
    );
    this.skippedUploads =
      (options.initialState?.answers?.__skippedUploads as string[]) ?? [];
    this.currentStepIndex = options.initialState?.currentStepIndex ?? 0;
    this.errorMsg = null;
    this.formStatus = "editing";
    this.isEditingFromReview = false;
    this.referenceId = "";
    this.showTermsModal = false;
    this.isSubmitting = false;
  }

  // ── Derived Properties ───────────────────────────────────────────────────

  public get moduleConfig(): ModuleConfig | null {
    if (!this.activeModule || !this.schema.modules[this.activeModule]) return null;
    return this.schema.modules[this.activeModule];
  }

  public get calculatedValues(): Record<string, any> {
    return resolveCalculatedValues(
      this.moduleConfig,
      this.userAnswers,
      this.calculationsRegistry
    );
  }

  public get resolvedDescriptions(): Record<string, string> {
    return resolveDescriptions(
      this.moduleConfig,
      this.userAnswers,
      this.calculatedValues,
      this.calculationsRegistry
    );
  }

  public get answers(): Record<string, any> {
    return { ...this.userAnswers, ...this.calculatedValues };
  }

  public get baseSteps(): string[] {
    if (!this.moduleConfig) return [];
    return getActiveSteps(this.moduleConfig, this.answers);
  }

  public get nonDeferredSteps(): string[] {
    return this.baseSteps.filter((step) => !this.skippedUploads.includes(step));
  }

  public get deferredSteps(): string[] {
    return this.baseSteps.filter((step) => this.skippedUploads.includes(step));
  }

  public get activeSteps(): string[] {
    return [...this.nonDeferredSteps, ...this.deferredSteps];
  }

  public get currentStepKey(): string | null {
    return this.activeSteps[this.currentStepIndex] ?? null;
  }

  public get currentBaseKey(): string | null {
    if (!this.currentStepKey) return null;
    return parseIteratedKey(this.currentStepKey).baseKey;
  }

  public get currentIteration(): number {
    if (!this.currentStepKey) return 0;
    return parseIteratedKey(this.currentStepKey).iteration;
  }

  public get currentField(): FieldConfig | null {
    if (!this.currentBaseKey || !this.moduleConfig) return null;
    return this.moduleConfig.fields[this.currentBaseKey] || null;
  }

  public get currentOptions(): OptionConfig[] {
    if (!this.currentField) return [];
    return resolveOptions(this.currentField, this.schema.sharedOptions);
  }

  public get currentLabel(): string {
    return formatStepLabel(
      this.moduleConfig,
      this.currentStepKey,
      this.currentField,
      this.lang
    );
  }

  public get currentDescription(): string | undefined {
    if (!this.currentBaseKey) return undefined;
    return (
      this.resolvedDescriptions[this.currentBaseKey] ??
      (typeof this.currentField?.description === "string"
        ? this.currentField.description
        : undefined)
    );
  }

  public get progressPercent(): number {
    if (this.activeSteps.length === 0) return 0;
    return Math.round((this.currentStepIndex / this.activeSteps.length) * 100);
  }

  // ── Actions ──────────────────────────────────────────────────────────────

  public openModule(moduleKey: string): void {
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

  public closeModule(): void {
    this.activeModule = null;
    this.notifyStateChange();
  }

  public setAnswer(value: any): void {
    if (!this.currentStepKey) return;
    const normalized = normalizeFieldValue(this.currentField, value);
    this.userAnswers = { ...this.userAnswers, [this.currentStepKey]: normalized };
    this.errorMsg = null;
    this.notifyStateChange();
  }

  public uploadLater(): void {
    if (!this.currentStepKey || this.currentField?.type !== "upload") return;
    if (
      this.currentStepIndex >= this.nonDeferredSteps.length ||
      this.currentStepIndex >= this.activeSteps.length - 1
    ) {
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

  public back(): void {
    this.errorMsg = null;
    if (this.currentStepIndex > 0) {
      this.currentStepIndex -= 1;
      this.notifyStateChange();
    }
  }

  public editField(stepKey: string): void {
    const idx = this.activeSteps.indexOf(stepKey);
    if (idx !== -1) {
      this.currentStepIndex = idx;
      this.isEditingFromReview = true;
      this.formStatus = "editing";
      this.errorMsg = null;
      this.notifyStateChange();
    }
  }

  public cancelEdit(): void {
    this.errorMsg = null;
    this.formStatus = "reviewing";
    this.isEditingFromReview = false;
    this.notifyStateChange();
  }

  public validateCurrentStep(): boolean {
    if (!this.currentField || !this.currentStepKey) return false;
    this.errorMsg = null;

    const value = this.answers[this.currentStepKey];
    const error = validateModuleStep({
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

  private syncRepeatableSegments(): void {
    if (!this.moduleConfig?.repeatableSegments) return;
    const segData = collectRepeatableSegmentData(
      this.moduleConfig,
      this.answers,
      this.activeSteps
    );
    const nextAnswers = { ...this.userAnswers };
    for (const segKey of Object.keys(this.moduleConfig.repeatableSegments)) {
      const rsKey = `__rs_${segKey}`;
      if (segData[rsKey]) {
        nextAnswers[rsKey] = segData[rsKey];
      } else {
        delete nextAnswers[rsKey];
      }
    }
    this.userAnswers = nextAnswers;
  }

  public handleNext(): boolean {
    if (!this.validateCurrentStep()) return false;
    if (!this.currentStepKey) return false;

    this.syncRepeatableSegments();

    if (this.currentStepIndex < this.activeSteps.length - 1) {
      this.currentStepIndex += 1;
      this.notifyStateChange();
    } else if (this.skipReview) {
      if (this.skipTerms) {
        void this.submit();
      } else {
        this.showTermsModal = true;
        this.notifyStateChange();
      }
    } else {
      this.formStatus = "reviewing";
      this.notifyStateChange();
    }

    return true;
  }

  public saveAndReturn(): boolean {
    if (!this.validateCurrentStep()) return false;
    if (!this.currentStepKey) return false;

    this.syncRepeatableSegments();
    this.formStatus = "reviewing";
    this.isEditingFromReview = false;
    this.notifyStateChange();
    return true;
  }

  public async submit(): Promise<void> {
    if (this.isSubmitting) return;
    this.isSubmitting = true;
    this.errorMsg = null;
    this.formStatus = "submitting";
    this.notifyStateChange();

    const cleanAnswers = filterVisibleAnswers(this.moduleConfig, this.answers);

    let payload = cleanAnswers;
    if (this.moduleConfig?.submission.transformRule) {
      const transform =
        this.calculationsRegistry[this.moduleConfig.submission.transformRule];
      if (transform) payload = transform(cleanAnswers);
    }

    try {
      const outcome = normalizeSubmitResult(await this.onComplete?.(payload));
      if (!outcome.ok) {
        this.errorMsg = outcome.error;
        this.formStatus = this.skipReview ? "editing" : "reviewing";
        return;
      }
      this.referenceId = outcome.referenceId;
      this.formStatus = "submitted";
    } catch (error: unknown) {
      this.formStatus = this.skipReview ? "editing" : "reviewing";
      this.errorMsg = extractErrorMessage(error, this.translations.submissionFailed);
    } finally {
      this.isSubmitting = false;
      this.notifyStateChange();
    }
  }

  public resolveLabel(key: string, value: any): string {
    return resolveFieldDisplayLabel(
      this.schema,
      this.moduleConfig,
      key,
      value,
      this.lang
    );
  }

  private notifyStateChange(): void {
    this.onStateChange?.({
      activeModule: this.activeModule,
      currentStepIndex: this.currentStepIndex,
      answers: this.answers,
    });
  }
}
