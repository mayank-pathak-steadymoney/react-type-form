import type { ValidationConfig, FieldConfig, ModuleConfig, Locale, TypeformTranslations } from "./types";
/**
 * Validates a card number using the Luhn checksum algorithm.
 * Strips spaces/dashes before checking.
 * Returns `true` if the number passes the Luhn check.
 */
export declare function luhn(raw: string): boolean;
/**
 * Validate a field value against its ValidationConfig.
 * Returns an error message string if validation fails, or `null` if valid.
 */
export declare function validateField(config: ValidationConfig | undefined, value: any, validatorsRegistry: Record<string, (value: any) => boolean> | undefined, fieldType: FieldConfig["type"], lang: Locale, translations: TypeformTranslations): string | null;
/**
 * Validate a step inside a module, applying repeatable-segment `optionalForSubsequentIterations`.
 */
export declare function validateModuleStep(params: {
    moduleConfig: ModuleConfig | null | undefined;
    stepKey: string;
    field: FieldConfig;
    value: any;
    validatorsRegistry?: Record<string, (value: any) => boolean>;
    lang: Locale;
    translations: TypeformTranslations;
}): string | null;
//# sourceMappingURL=validation.d.ts.map