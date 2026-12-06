import type { FieldConfig, OptionConfig, DisplayConfig, LocaleLable, Locale, FormCompleteResult, TypeformTranslations } from "./types";
/**
 * Resolve a field's selectable options.
 *
 * Options may be defined inline on the field (`field.options`) or referenced
 * from a shared pool via `field.optionsSource`. Returns an empty array when
 * neither source provides options.
 */
export declare function resolveOptions(field: FieldConfig, sharedOptions?: Record<string, OptionConfig[]>): OptionConfig[];
/**
 * Extract localized text for a field that can be a string or a localized map.
 */
export declare function getLocalizedText(value: any, lang?: Locale): string;
/**
 * Helper to generate a complete LocaleLable object for configured locales.
 */
export declare function createLocaleLabel(enValue?: string, locales?: Locale[], existing?: Partial<LocaleLable>): LocaleLable;
export interface NormalizedSubmitResult {
    ok: boolean;
    referenceId: string;
    error: string | null;
}
/**
 * Normalize the value returned by an `onComplete` submission handler into a
 * consistent `{ ok, referenceId, error }` structure.
 */
export declare function normalizeSubmitResult(result: FormCompleteResult): NormalizedSubmitResult;
/**
 * Extract an actionable error message from a thrown submission error.
 * Throws explicitly if the error has no message.
 */
export declare function extractErrorMessage(error: unknown): string;
/**
 * Validate at the form boundary that all required translation keys are provided.
 */
export declare function assertTranslations(translations: TypeformTranslations): void;
export interface FormatDisplayOptions {
    currencyFractionDigits?: number;
    rateDecimals?: number;
    numberFractionDigits?: number;
}
/**
 * Format a field or receipt value using its DisplayConfig and field metadata.
 */
export declare function formatDisplayValue(value: any, display: DisplayConfig | undefined, lang: Locale, answers?: Record<string, any>, resolveLabel?: (key: string, value: any) => string, key?: string, fieldType?: FieldConfig["type"], options?: FormatDisplayOptions): string;
//# sourceMappingURL=utils.d.ts.map