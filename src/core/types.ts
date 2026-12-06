export type Locale = string;

export type LocaleLable = Record<string, string>;

export interface SchemaConfig {
  title: LocaleLable;
  sharedOptions?: Record<string, OptionConfig[]>;
  modules: Record<string, ModuleConfig>;
  loaderScreen: LoaderScreen;
}

// ─── Repeatable Segment Types ────────────────────────────────────────────────

/**
 * A step entry is either a plain field key (string) or a reference to a
 * repeatable segment via `{ $repeatableSegment: "segmentKey" }`.
 */
export type StepEntry = string | { $repeatableSegment: string };

/** Determines if a StepEntry is a repeatable segment reference. */
export function isRepeatableSegmentRef(
  entry: StepEntry
): entry is { $repeatableSegment: string } {
  return typeof entry === "object" && entry !== null && "$repeatableSegment" in entry;
}

export interface RepeatableSegmentConfig {
  /** The gate field key — a yes/no choice that controls first entry (e.g., "Do you have existing loans?") */
  gateField: string;
  /** Value of gateField that means "yes, enter the segment" */
  continueValue: any;
  /** Ordered step keys within one iteration (excluding gate fields) */
  steps: string[];
  /**
   * Optional separate gate field shown after the first pass to ask
   * "Do you have more?" If omitted, gateField is re-used.
   */
  loopGateField?: string;
  maxIterations?: number;
  isFirstIterationMandatory?: boolean;
  optionalForSubsequentIterations?: string[];
}

/** Receipt configuration for a repeatable segment's iterations. */
export interface RepeatableSegmentReceiptConfig {
  /** The segment key this config is for */
  segmentKey: string;
  /** Human-readable label for the group (e.g., "Existing Loan") */
  iterationLabel: LocaleLable;
  /** Fields to show per iteration */
  fields: Array<{
    key: string;
    label: LocaleLable;
    display?: DisplayConfig;
  }>;
}

export interface LoaderScreen {
  title: LocaleLable;
  description: LocaleLable;
}

export interface ModuleConfig {
  title: LocaleLable;
  subtitle: LocaleLable;
  steps: StepEntry[];
  fields: Record<string, FieldConfig>;
  submission: SubmissionConfig;
  /** Repeatable segment definitions referenced by steps via $repeatableSegment */
  repeatableSegments?: Record<string, RepeatableSegmentConfig>;
}

export interface OptionConfig {
  label: LocaleLable;
  value: any;
  data?: any;
}

export interface FieldConfig {
  type:
    | "tab"
    | "numeric"
    | "text"
    | "card"
    | "readonly"
    | "choice"
    | "dropdown"
    | "upload"
    | "date"
    | "address";
  label: LocaleLable;
  hint?: LocaleLable;
  helpUrl?: LocaleLable;
  description?: LocaleLable | CalculationConfig;
  placeholder?: LocaleLable;
  options?: OptionConfig[];
  optionsSource?: string;
  autoAdvance?: boolean;
  visibleIf?: VisibilityConfig | CompoundVisibilityConfig;
  display?: DisplayConfig;
  calculation?: CalculationConfig;
  validation?: ValidationConfig;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
}

// ─── Visibility Types ────────────────────────────────────────────────────────

export interface VisibilityConfig {
  field: string;
  operator: "equals" | "notEquals" | "in" | "notIn" | "contains";
  value: any;
}

export interface CompoundVisibilityConfig {
  and?: VisibilityConfig[];
  or?: VisibilityConfig[];
}

// ─── Display & Validation Types ──────────────────────────────────────────────

export interface DisplayConfig {
  format: "currency" | "rate" | "number" | "text";
  currencyCode?: string;
  quoteCurrencyCode?: string;
  numberLocale?: string;
}

export interface ValidationConfig {
  required?: boolean;
  min?: number;
  max?: number;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  maxFileSize?: number;
  maxFiles?: number;
  customValidator?: string;
  message?: Record<string, string | LocaleLable>;
}

// ─── Calculation Types ───────────────────────────────────────────────────────

export interface CalculationConfig {
  rule: string;
  inputs: string[];
}

export type CalculationFunction = (inputs: Record<string, any>) => any;

// ─── Submission Types ────────────────────────────────────────────────────────

export interface SubmissionConfig {
  transformRule?: string;
  successScreen: SuccessScreenConfig;
}

export interface SuccessScreenConfig {
  title: LocaleLable;
  subtitle?: LocaleLable;
  disclaimer?: LocaleLable;
  receiptFields: Array<{
    key: string;
    label: LocaleLable;
    display?: DisplayConfig;
  }>;
  /** Receipt configs for repeatable segments (renders iterations as grouped rows) */
  repeatableSegmentReceipts?: RepeatableSegmentReceiptConfig[];
}

// ─── State & Props Types ─────────────────────────────────────────────────────

export interface SerializableFormState {
  activeModule: string | null;
  currentStepIndex: number;
  answers: Record<string, any>;
}

export interface TypeformValidationTranslations {
  required: string;
  min: string;
  max: string;
  minLength: string;
  maxLength: string;
  pattern: string;
  invalidDate: string;
  positiveNumber: string;
  invalidCardNumber: string;
  luhn: string;
  maxFileSize: string;
  maxFiles: string;
  customValidator: string;
  defaultFileName: string;
}

export interface TypeformTranslations {
  formTitle: string;
  cancel: string;
  back: string;
  next: string;
  submit: string;
  edit: string;
  close: string;
  pressEscToExit: string;
  editingDetail: string;
  questionOf: string;
  complete: string;
  uploadLater: string;
  orPress: string;
  saveAndReturn: string;
  reviewDetails: string;
  reviewYourDetails: string;
  reviewSubtitle: string;
  cancelAndExit: string;
  confirmAndSubmit: string;
  termsAndConditions: string;
  yourAgreement: string;
  agree: string;
  doneAndClose: string;
  refId: string;
  receiptSummaryTitle: string;
  loginToProceed: string;
  enterCardNumber: string;
  selectOption: string;
  typeToSearch: string;
  datePlaceholder: string;
  numericPlaceholder: string;
  addMoreFiles: string;
  dragAndDropFiles: string;
  tapToUpload: string;
  anyNumberOfFiles: string;
  maxFilesReached: string;
  maxFileSize: string;
  filesCount: string;
  fetchingPostalInfo: string;
  flatHouseNumber: string;
  flatHousePlaceholder: string;
  streetRoadDetails: string;
  streetRoadPlaceholder: string;
  pinCode: string;
  pinCodePlaceholder: string;
  localityArea: string;
  localityAreaPlaceholder: string;
  selectLocalitySuggestion: string;
  landmark: string;
  landmarkPlaceholder: string;
  cityDistrict: string;
  cityDistrictPlaceholder: string;
  state: string;
  statePlaceholder: string;
  country: string;
  countryPlaceholder: string;
  validation: TypeformValidationTranslations;
}

export interface PostalLookupResult {
  city: string;
  state: string;
  suggestions: string[];
}

export type PostalLookupHandler = (
  postalCode: string
) => Promise<PostalLookupResult | null>;

export type FormSubmitResult =
  | { success?: true; referenceId?: string }
  | { success: false; error: string };

export type FormCompleteResult =
  | void
  | boolean
  | string
  | FormSubmitResult;

export interface FormEngineProps {
  initialState?: SerializableFormState;
  onStateChange?: (state: SerializableFormState) => void;
  onComplete?: (
    answers: Record<string, any>
  ) => FormCompleteResult | Promise<FormCompleteResult>;
  schema: SchemaConfig;
  requestedFields?: string[];
  calculationsRegistry?: Record<string, CalculationFunction>;
  validatorsRegistry?: Record<string, (value: any) => boolean>;
  source?: string;
  lang: Locale;
  dialogOnly?: boolean;
  skipReview?: boolean;
  skipTerms?: boolean;
  contextBanner?: any;
  translations: TypeformTranslations;
  postalLookup?: PostalLookupHandler;
  addressCountry?: string;
}
