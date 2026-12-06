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
import { getActiveSteps, parseIteratedKey, evaluateVisibility } from "./visibility";
import { validateField } from "./validation";
import {
  resolveOptions,
  getLocalizedText,
  normalizeSubmitResult,
  extractErrorMessage,
  assertTranslations,
} from "./utils";
import { resolveCalculatedValues, resolveDescriptions } from "./calculations";

export interface FormStateMachineOptions {
  initialState?: SerializableFormState;
  schema: SchemaConfig;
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

  private onStateChange?: (state: SerializableFormState) => void;
  private onComplete?: FormEngineProps["onComplete"];

  constructor(options: FormStateMachineOptions) {
    assertTranslations(options.translations);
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
    this.skippedUploads = (options.initialState?.answers?.__skippedUploads as string[]) ?? [];
    this.currentStepIndex = options.initialState?.currentStepIndex ?? 0;
    this.errorMsg = null;
    this.formStatus = "editing";
    this.isEditingFromReview = false;
    this.referenceId = "";
    this.showTermsModal = false;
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
    if (!this.currentField || !this.currentStepKey) return "";
    const { baseKey, iteration } = parseIteratedKey(this.currentStepKey);

    if (this.moduleConfig?.repeatableSegments) {
      for (const [segKey, seg] of Object.entries(this.moduleConfig.repeatableSegments)) {
        if (seg.steps.includes(baseKey)) {
          const receiptConfig = this.moduleConfig.submission?.successScreen?.repeatableSegmentReceipts?.find(
            (r) => r.segmentKey === segKey
          );
          const segmentLabel = receiptConfig?.iterationLabel
            ? getLocalizedText(receiptConfig.iterationLabel, this.lang)
            : segKey.replace(/([A-Z])/g, " $1").trim();

          if (segKey === "applicants") {
            if (iteration === 0) {
              return getLocalizedText(this.currentField.label, this.lang);
            } else {
              return `Co-Applicant ${getLocalizedText(this.currentField.label, this.lang)}`;
            }
          } else {
            return `[${segmentLabel} #${iteration + 1}] ${getLocalizedText(this.currentField.label, this.lang)}`;
          }
        }
      }
    }
    return getLocalizedText(this.currentField.label, this.lang);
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
    this.notifyStateChange();
  }

  public closeModule(): void {
    this.activeModule = null;
    this.notifyStateChange();
  }

  public setAnswer(value: any): void {
    if (!this.currentStepKey) return;
    this.userAnswers = { ...this.userAnswers, [this.currentStepKey]: value };
    this.errorMsg = null;
    this.cleanStaleAnswers();
    this.notifyStateChange();
  }

  public uploadLater(): void {
    if (!this.currentStepKey || this.currentField?.type !== "upload") return;
    const nextSkipped = [...this.skippedUploads, this.currentStepKey];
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

    const { baseKey, iteration } = parseIteratedKey(this.currentStepKey);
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

    const error = validateField(
      validationConfig,
      value,
      this.validatorsRegistry,
      this.currentField.type,
      this.lang,
      this.translations
    );

    if (error) {
      this.errorMsg = error;
      return false;
    }

    return true;
  }

  public handleNext(): boolean {
    if (!this.validateCurrentStep()) return false;
    if (!this.currentStepKey) return false;

    const { iteration } = parseIteratedKey(this.currentStepKey);

    // Repeatable Segment collection
    if (this.moduleConfig?.repeatableSegments) {
      for (const [segKey, seg] of Object.entries(this.moduleConfig.repeatableSegments)) {
        const segStepsInIter = this.activeSteps.filter((step) => {
          const parsed = parseIteratedKey(step);
          return parsed.iteration === iteration && seg.steps.includes(parsed.baseKey);
        });

        const lastActiveSegStep = segStepsInIter[segStepsInIter.length - 1];

        if (this.currentStepKey === lastActiveSegStep) {
          const iterationData: Record<string, any> = {};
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
          } else {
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
    } else {
      if (this.skipReview) {
        if (this.skipTerms) {
          this.submit();
        } else {
          this.showTermsModal = true;
        }
      } else {
        this.formStatus = "reviewing";
      }
    }

    this.notifyStateChange();
    return true;
  }

  public saveAndReturn(): boolean {
    if (!this.validateCurrentStep()) return false;
    if (!this.currentStepKey) return false;

    const { iteration } = parseIteratedKey(this.currentStepKey);

    if (this.moduleConfig?.repeatableSegments) {
      for (const [segKey, seg] of Object.entries(this.moduleConfig.repeatableSegments)) {
        const segStepsInIter = this.activeSteps.filter((step) => {
          const parsed = parseIteratedKey(step);
          return parsed.iteration === iteration && seg.steps.includes(parsed.baseKey);
        });

        const lastActiveSegStep = segStepsInIter[segStepsInIter.length - 1];

        if (this.currentStepKey === lastActiveSegStep) {
          const iterationData: Record<string, any> = {};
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
          } else {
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

  public async submit(): Promise<void> {
    this.errorMsg = null;
    this.formStatus = "submitting";
    this.notifyStateChange();

    const cleanAnswers = { ...this.answers };
    delete cleanAnswers.__skippedUploads;

    let payload = cleanAnswers;
    if (this.moduleConfig?.submission.transformRule) {
      const transform = this.calculationsRegistry[this.moduleConfig.submission.transformRule];
      if (transform) payload = transform(cleanAnswers);
    }

    try {
      const outcome = normalizeSubmitResult(await this.onComplete?.(payload));
      if (!outcome.ok) {
        this.errorMsg = outcome.error;
        this.formStatus = this.skipReview ? "editing" : "reviewing";
        this.notifyStateChange();
        return;
      }
      this.referenceId = outcome.referenceId;
      this.formStatus = "submitted";
      this.notifyStateChange();
    } catch (error: unknown) {
      this.formStatus = this.skipReview ? "editing" : "reviewing";
      this.errorMsg = extractErrorMessage(error);
      this.notifyStateChange();
    }
  }

  public resolveLabel(key: string, value: any): string {
    if (!this.moduleConfig) return String(value ?? "");
    const { baseKey } = parseIteratedKey(key);
    const field = this.moduleConfig.fields[baseKey];
    if (!field) return String(value ?? "");

    if (value && typeof value === "object" && "name" in value) {
      return value.name;
    }

    if (
      field.type === "dropdown" ||
      field.type === "choice" ||
      field.type === "tab"
    ) {
      const options = resolveOptions(field, this.schema.sharedOptions);
      const option = options.find((o) => o.value === value);
      return option ? getLocalizedText(option.label, this.lang) : String(value ?? "");
    }
    return String(value ?? "");
  }

  private cleanStaleAnswers(): void {
    if (!this.moduleConfig) return;
    const keysToRemove: string[] = [];

    for (const [key, field] of Object.entries(this.moduleConfig.fields)) {
      if (
        field.visibleIf &&
        !evaluateVisibility(field.visibleIf, this.answers) &&
        this.userAnswers[key] !== undefined
      ) {
        keysToRemove.push(key);
      }
    }

    if (keysToRemove.length > 0) {
      const next = { ...this.userAnswers };
      keysToRemove.forEach((k) => delete next[k]);
      this.userAnswers = next;
    }
  }

  private notifyStateChange(): void {
    this.onStateChange?.({
      activeModule: this.activeModule,
      currentStepIndex: this.currentStepIndex,
      answers: this.answers,
    });
  }
}
