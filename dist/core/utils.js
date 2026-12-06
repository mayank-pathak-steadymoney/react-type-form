"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolveOptions = resolveOptions;
exports.getLocalizedText = getLocalizedText;
exports.createLocaleLabel = createLocaleLabel;
exports.normalizeSubmitResult = normalizeSubmitResult;
exports.extractErrorMessage = extractErrorMessage;
exports.assertTranslations = assertTranslations;
exports.formatDisplayValue = formatDisplayValue;
/**
 * Resolve a field's selectable options.
 *
 * Options may be defined inline on the field (`field.options`) or referenced
 * from a shared pool via `field.optionsSource`. Returns an empty array when
 * neither source provides options.
 */
function resolveOptions(field, sharedOptions) {
    if (field.options)
        return field.options;
    if (field.optionsSource && sharedOptions?.[field.optionsSource]) {
        return sharedOptions[field.optionsSource];
    }
    return [];
}
/**
 * Extract localized text for a field that can be a string or a localized map.
 */
function getLocalizedText(value, lang = "en") {
    if (value === null || value === undefined)
        return "";
    if (typeof value === "string")
        return value;
    if (typeof value === "object") {
        return value[lang] || value["en"] || "";
    }
    return String(value);
}
/**
 * Helper to generate a complete LocaleLable object for configured locales.
 */
function createLocaleLabel(enValue = "", locales = ["en"], existing) {
    const result = {};
    for (const locale of locales) {
        if (locale === "en") {
            result.en = existing?.en || enValue;
        }
        else {
            result[locale] = existing?.[locale] || "";
        }
    }
    return result;
}
/**
 * Normalize the value returned by an `onComplete` submission handler into a
 * consistent `{ ok, referenceId, error }` structure.
 */
function normalizeSubmitResult(result) {
    if (result === false) {
        return { ok: false, referenceId: "", error: null };
    }
    if (typeof result === "string") {
        return { ok: true, referenceId: result.trim(), error: null };
    }
    if (result && typeof result === "object") {
        if (result.success === false) {
            const err = typeof result.error === "string" ? result.error.trim() : "";
            if (!err) {
                throw new Error('onComplete returned { success: false } without a non-empty "error" message.');
            }
            return { ok: false, referenceId: "", error: err };
        }
        return {
            ok: true,
            referenceId: typeof result.referenceId === "string" ? result.referenceId.trim() : "",
            error: null,
        };
    }
    return { ok: true, referenceId: "", error: null };
}
/**
 * Extract an actionable error message from a thrown submission error.
 * Throws explicitly if the error has no message.
 */
function extractErrorMessage(error) {
    if (error instanceof Error) {
        const msg = error.message.trim();
        if (msg)
            return msg;
        if (error.name)
            return error.name;
    }
    if (typeof error === "string" && error.trim()) {
        return error.trim();
    }
    throw new Error("onComplete rejected without an error message.");
}
const REQUIRED_TRANSLATION_KEYS = [
    "formTitle",
    "cancel",
    "back",
    "next",
    "submit",
    "edit",
    "close",
    "pressEscToExit",
    "editingDetail",
    "questionOf",
    "complete",
    "uploadLater",
    "orPress",
    "saveAndReturn",
    "reviewDetails",
    "reviewYourDetails",
    "reviewSubtitle",
    "cancelAndExit",
    "confirmAndSubmit",
    "termsAndConditions",
    "yourAgreement",
    "agree",
    "doneAndClose",
    "refId",
    "receiptSummaryTitle",
    "loginToProceed",
    "enterCardNumber",
    "selectOption",
    "typeToSearch",
    "datePlaceholder",
    "numericPlaceholder",
    "addMoreFiles",
    "dragAndDropFiles",
    "tapToUpload",
    "anyNumberOfFiles",
    "maxFilesReached",
    "maxFileSize",
    "filesCount",
    "fetchingPostalInfo",
    "flatHouseNumber",
    "flatHousePlaceholder",
    "streetRoadDetails",
    "streetRoadPlaceholder",
    "pinCode",
    "pinCodePlaceholder",
    "localityArea",
    "localityAreaPlaceholder",
    "selectLocalitySuggestion",
    "landmark",
    "landmarkPlaceholder",
    "cityDistrict",
    "cityDistrictPlaceholder",
    "state",
    "statePlaceholder",
    "country",
    "countryPlaceholder",
];
const REQUIRED_VALIDATION_KEYS = [
    "required",
    "min",
    "max",
    "minLength",
    "maxLength",
    "pattern",
    "invalidDate",
    "positiveNumber",
    "invalidCardNumber",
    "luhn",
    "maxFileSize",
    "maxFiles",
    "customValidator",
    "defaultFileName",
];
/**
 * Validate at the form boundary that all required translation keys are provided.
 */
function assertTranslations(translations) {
    if (!translations || typeof translations !== "object") {
        throw new Error("react-type-form: translations prop is required.");
    }
    const missing = [];
    for (const key of REQUIRED_TRANSLATION_KEYS) {
        if (typeof translations[key] !== "string" || translations[key].length === 0) {
            missing.push(key);
        }
    }
    if (!translations.validation || typeof translations.validation !== "object") {
        missing.push("validation");
    }
    else {
        for (const key of REQUIRED_VALIDATION_KEYS) {
            if (typeof translations.validation[key] !== "string" ||
                translations.validation[key].length === 0) {
                missing.push(`validation.${key}`);
            }
        }
    }
    if (missing.length > 0) {
        throw new Error(`react-type-form: Missing required translation key(s): ${missing.join(", ")}`);
    }
}
/**
 * Format a field or receipt value using its DisplayConfig and field metadata.
 */
function formatDisplayValue(value, display, lang, answers = {}, resolveLabel, key = "", fieldType, options = {}) {
    if (value === null || value === undefined || value === "") {
        return "—";
    }
    if (fieldType === "address") {
        const lines = typeof value === "string" ? value.split("\n") : [];
        const formatted = lines.filter((line) => line.trim() !== "").join(", ");
        return formatted || "—";
    }
    if (Array.isArray(value)) {
        if (value.length === 0)
            return "—";
        return value
            .map((f) => (typeof f === "object" && f !== null && "name" in f ? f.name : String(f)))
            .join(", ");
    }
    if (typeof value === "object" && value !== null && "name" in value) {
        return value.name;
    }
    if (display) {
        switch (display.format) {
            case "currency": {
                if (!display.currencyCode) {
                    throw new Error('DisplayConfig with format "currency" requires "currencyCode".');
                }
                const num = Number(value);
                if (!Number.isFinite(num)) {
                    throw new Error(`Invalid numeric value for currency display: ${String(value)}`);
                }
                return new Intl.NumberFormat(display.numberLocale ?? lang, {
                    style: "currency",
                    currency: display.currencyCode,
                    minimumFractionDigits: options.currencyFractionDigits ?? 2,
                }).format(num);
            }
            case "rate": {
                const base = answers.currency;
                const quote = display.quoteCurrencyCode ?? display.currencyCode;
                if (!base || !quote) {
                    throw new Error('DisplayConfig with format "rate" requires answers.currency and quoteCurrencyCode (or currencyCode).');
                }
                const num = Number(value);
                if (!Number.isFinite(num)) {
                    throw new Error(`Invalid numeric value for rate display: ${String(value)}`);
                }
                return `1 ${base} = ${num.toFixed(options.rateDecimals ?? 4)} ${quote}`;
            }
            case "number": {
                const num = Number(value);
                if (!Number.isFinite(num)) {
                    throw new Error(`Invalid numeric value for number display: ${String(value)}`);
                }
                return num.toLocaleString(display.numberLocale ?? lang, options.numberFractionDigits !== undefined
                    ? { minimumFractionDigits: options.numberFractionDigits }
                    : undefined);
            }
            case "text":
                return resolveLabel ? resolveLabel(key, value) : String(value);
        }
    }
    return resolveLabel ? resolveLabel(key, value) : String(value);
}
//# sourceMappingURL=utils.js.map