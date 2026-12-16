import type {
  ValidationConfig,
  FieldConfig,
  ModuleConfig,
  Locale,
  TypeformTranslations,
  TypeformValidationTranslations,
} from "./types";
import { getLocalizedText } from "./utils";
import { parseIteratedKey } from "./visibility";

// ─── Luhn Algorithm (ISO/IEC 7812) ──────────────────────────────────────────

/**
 * Validates a card number using the Luhn checksum algorithm.
 * Strips spaces/dashes before checking.
 * Returns `true` if the number passes the Luhn check.
 */
export function luhn(raw: string): boolean {
  const digits = raw.replace(/[\s-]/g, "");

  // Must be all digits and between 13-19 characters (ISO/IEC 7812)
  if (!/^\d{13,19}$/.test(digits)) return false;

  let sum = 0;
  let double = false;

  // Walk right-to-left
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = parseInt(digits[i], 10);

    if (double) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }

    sum += digit;
    double = !double;
  }

  return sum % 10 === 0;
}

function isValidCalendarDate(raw: string): boolean {
  const dateRegex = /^(\d{2})\/(\d{2})\/(\d{4})$/;
  const match = dateRegex.exec(raw.trim());
  if (!match) return false;
  const day = parseInt(match[1], 10);
  const month = parseInt(match[2], 10);
  const year = parseInt(match[3], 10);
  if (month < 1 || month > 12 || day < 1 || day > 31 || year < 1900 || year > 2100) {
    return false;
  }
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

// ─── Generic Validation Engine ──────────────────────────────────────────────

/**
 * Validate a field value against its ValidationConfig.
 * Returns an error message string if validation fails, or `null` if valid.
 */
export function validateField(
  config: ValidationConfig | undefined,
  value: any,
  validatorsRegistry: Record<string, (value: any) => boolean> = {},
  fieldType: FieldConfig["type"],
  lang: Locale,
  translations: TypeformTranslations
): string | null {
  const getMsg = (
    key: keyof TypeformValidationTranslations,
    params?: Record<string, string>
  ): string => {
    let msg = translations.validation[key];
    if (params) {
      for (const [pKey, pVal] of Object.entries(params)) {
        msg = msg.replace(new RegExp(`\\{${pKey}\\}`, "g"), String(pVal));
      }
    }
    return msg;
  };

  if (!config) {
    if (value === null || value === undefined || String(value).trim() === "") {
      return null;
    }
    if (fieldType === "numeric") {
      const trimmed = String(value).trim();
      const num = Number(trimmed);
      if (trimmed === "" || !Number.isFinite(num) || num <= 0) {
        return getMsg("positiveNumber");
      }
    }
    if (fieldType === "card") {
      const stripped = String(value).replace(/[\s-]/g, "");
      if (!/^\d+$/.test(stripped)) {
        return getMsg("invalidCardNumber");
      }
      if (!luhn(stripped)) {
        return getMsg("luhn");
      }
    }
    if (fieldType === "date" && !isValidCalendarDate(String(value))) {
      return getMsg("invalidDate");
    }
    return null;
  }

  // ── Required ───────────────────────────────────────────────────────────
  if (config.required) {
    const isEmpty =
      value === null ||
      value === undefined ||
      (Array.isArray(value) && value.length === 0) ||
      (typeof value === "string" && value.trim() === "") ||
      (fieldType === "address" &&
        typeof value === "string" &&
        !value.split("\n").slice(0, 6).some((line) => line.trim() !== ""));
    if (isEmpty) {
      return config.message?.required
        ? getLocalizedText(config.message.required, lang)
        : getMsg("required");
    }
  }

  // Skip further checks if value is empty and not required
  if (
    value === null ||
    value === undefined ||
    (Array.isArray(value) && value.length === 0) ||
    String(value).trim() === "" ||
    (fieldType === "address" &&
      typeof value === "string" &&
      !value.split("\n").slice(0, 6).some((line) => line.trim() !== ""))
  ) {
    return null;
  }

  // ── Numeric (built-in strict number check) ─────────────────────────────
  if (fieldType === "numeric") {
    const trimmed = String(value).trim();
    const num = Number(trimmed);
    if (trimmed === "" || !Number.isFinite(num) || (config.min === undefined && num <= 0)) {
      return getMsg("positiveNumber");
    }
  }

  // ── Min (numeric) ──────────────────────────────────────────────────────
  if (config.min !== undefined) {
    const num = Number(String(value).trim());
    if (!Number.isFinite(num) || num < config.min) {
      return config.message?.min
        ? getLocalizedText(config.message.min, lang)
        : getMsg("min", { min: String(config.min) });
    }
  }

  // ── Max (numeric) ──────────────────────────────────────────────────────
  if (config.max !== undefined) {
    const num = Number(String(value).trim());
    if (!Number.isFinite(num) || num > config.max) {
      return config.message?.max
        ? getLocalizedText(config.message.max, lang)
        : getMsg("max", { max: String(config.max) });
    }
  }

  // ── Min Length (string) ────────────────────────────────────────────────
  if (config.minLength !== undefined) {
    const valStr = String(value);
    if (valStr.length < config.minLength) {
      return config.message?.minLength
        ? getLocalizedText(config.message.minLength, lang)
        : getMsg("minLength", { minLength: String(config.minLength) });
    }
  }

  // ── Max Length (string) ────────────────────────────────────────────────
  if (config.maxLength !== undefined) {
    const valStr = String(value);
    if (valStr.length > config.maxLength) {
      return config.message?.maxLength
        ? getLocalizedText(config.message.maxLength, lang)
        : getMsg("maxLength", { maxLength: String(config.maxLength) });
    }
  }

  // ── Pattern (regex) ────────────────────────────────────────────────────
  if (config.pattern) {
    let regex: RegExp;
    try {
      regex = new RegExp(config.pattern);
    } catch {
      throw new Error(`Invalid validation regex pattern: ${config.pattern}`);
    }
    if (!regex.test(String(value))) {
      return config.message?.pattern
        ? getLocalizedText(config.message.pattern, lang)
        : getMsg("pattern");
    }
  }

  // ── Date (built-in for "date" type fields) ─────────────────────────────
  if (fieldType === "date" && !isValidCalendarDate(String(value))) {
    const customMsg = config.message?.invalidDate ?? config.message?.pattern;
    return customMsg ? getLocalizedText(customMsg, lang) : getMsg("invalidDate");
  }

  // ── Card / Luhn (built-in for "card" type fields) ─────────────────────
  if (fieldType === "card") {
    const stripped = String(value).replace(/[\s-]/g, "");
    if (!/^\d+$/.test(stripped)) {
      return getMsg("invalidCardNumber");
    }
    if (!luhn(stripped)) {
      return config.message?.luhn
        ? getLocalizedText(config.message.luhn, lang)
        : getMsg("luhn");
    }
  }

  // ── Max File Size & Max Files (for uploads, value is an array of file objects) ─
  if (fieldType === "upload" && Array.isArray(value)) {
    if (config.maxFileSize !== undefined) {
      for (const file of value) {
        if (file && typeof file === "object" && "size" in file) {
          const sizeInMB = file.size / (1024 * 1024);
          if (sizeInMB > config.maxFileSize) {
            return config.message?.maxFileSize
              ? getLocalizedText(config.message.maxFileSize, lang)
              : getMsg("maxFileSize", {
                  name: file.name ? String(file.name) : translations.validation.defaultFileName,
                  size: String(config.maxFileSize),
                });
          }
        }
      }
    }

    if (config.maxFiles !== undefined && value.length > config.maxFiles) {
      return config.message?.maxFiles
        ? getLocalizedText(config.message.maxFiles, lang)
        : getMsg("maxFiles", { max: String(config.maxFiles) });
    }
  }

  // ── Custom Validator ───────────────────────────────────────────────────
  if (config.customValidator) {
    const validator = validatorsRegistry[config.customValidator];
    if (validator && !validator(value)) {
      return config.message?.customValidator
        ? getLocalizedText(config.message.customValidator, lang)
        : getMsg("customValidator");
    }
  }

  return null;
}

/**
 * Validate a step inside a module, applying repeatable-segment `optionalForSubsequentIterations`.
 */
export function validateModuleStep(params: {
  moduleConfig: ModuleConfig | null | undefined;
  stepKey: string;
  field: FieldConfig;
  value: any;
  validatorsRegistry?: Record<string, (value: any) => boolean>;
  lang: Locale;
  translations: TypeformTranslations;
}): string | null {
  const {
    moduleConfig,
    stepKey,
    field,
    value,
    validatorsRegistry = {},
    lang,
    translations,
  } = params;

  const { baseKey, iteration } = parseIteratedKey(stepKey);
  let validationConfig = field.validation;

  if (iteration > 0 && moduleConfig?.repeatableSegments) {
    for (const seg of Object.values(moduleConfig.repeatableSegments)) {
      if (
        seg.steps.includes(baseKey) &&
        seg.optionalForSubsequentIterations?.includes(baseKey)
      ) {
        validationConfig = { ...validationConfig, required: false };
        break;
      }
    }
  }

  return validateField(
    validationConfig,
    value,
    validatorsRegistry,
    field.type,
    lang,
    translations
  );
}
