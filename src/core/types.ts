export type Locale = string;

export type LocaleLabel = Record<string, string>;

export interface SchemaConfig {
  title: LocaleLabel;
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
  /** When true, omits the `[segmentLabel #1]` prefix on the first iteration. */
  omitFirstIterationLabel?: boolean;
  /** Optional localized prefix prepended on iterations > 0 (e.g., "Co-Applicant"). */
  subsequentIterationLabelPrefix?: LocaleLabel;
}

/** Receipt configuration for a repeatable segment's iterations. */
export interface RepeatableSegmentReceiptConfig {
  /** The segment key this config is for */
  segmentKey: string;
  /** Human-readable label for the group (e.g., "Existing Loan") */
  iterationLabel: LocaleLabel;
  /** Fields to show per iteration */
  fields: Array<{
    key: string;
    label: LocaleLabel;
    display?: DisplayConfig;
  }>;
}

export interface LoaderScreen {
  title: LocaleLabel;
  description: LocaleLabel;
}

export interface ModuleConfig {
  title: LocaleLabel;
  subtitle: LocaleLabel;
  steps: StepEntry[];
  fields: Record<string, FieldConfig>;
  submission: SubmissionConfig;
  /** Repeatable segment definitions referenced by steps via $repeatableSegment */
  repeatableSegments?: Record<string, RepeatableSegmentConfig>;
}

export interface OptionConfig {
  label: LocaleLabel;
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
  label: LocaleLabel;
  hint?: LocaleLabel;
  helpUrl?: LocaleLabel;
  description?: LocaleLabel | CalculationConfig;
  placeholder?: LocaleLabel;
  options?: OptionConfig[];
  optionsSource?: string;
  autoAdvance?: boolean;
  visibleIf?: VisibilityConfig | CompoundVisibilityConfig;
  display?: DisplayConfig;
  calculation?: CalculationConfig;
  validation?: ValidationConfig;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  /** Optional initial calendar year for date pickers when no value is entered yet. */
  defaultYear?: number;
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
  baseCurrencyCode?: string;
  baseCurrencyField?: string;
  prefix?: LocaleLabel;
  prefixField?: string;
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
  accept?: string[];
  customValidator?: string;
  message?: Record<string, string | LocaleLabel>;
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
  title: LocaleLabel;
  subtitle?: LocaleLabel;
  disclaimer?: LocaleLabel;
  receiptFields: Array<{
    key: string;
    label: LocaleLabel;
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
  submissionFailed?: string;
  validation: TypeformValidationTranslations;
}

export interface UploadedFile {
  name: string;
  size: number;
  type: string;
  base64?: string;
  uri?: string;
  url?: string;
}

export type FileUploadHandler = (field: FieldConfig) => Promise<UploadedFile[]>;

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
  lang: Locale;
  initialModuleKey?: string | null;
  dialogOnly?: boolean;
  skipReview?: boolean;
  skipTerms?: boolean;
  hideCloseButton?: boolean;
  onClose?: () => void;
  contextBanner?: any;
  translations: TypeformTranslations;
  postalLookup?: PostalLookupHandler;
  addressCountry?: string;
  fileUploadHandler?: FileUploadHandler;
  isModuleLocked?: boolean;
  isModuleAccessLoading?: boolean;
  onLockedModuleClick?: (moduleKey?: string) => void;
  lockedActionLabel?: string;
  onOpenUrl?: (url: string) => void;
}
