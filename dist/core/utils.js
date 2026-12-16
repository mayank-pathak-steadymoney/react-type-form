"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolveOptions = resolveOptions;
exports.getLocalizedText = getLocalizedText;
exports.createLocaleLabel = createLocaleLabel;
exports.normalizeFieldValue = normalizeFieldValue;
exports.normalizeAnswersForModule = normalizeAnswersForModule;
exports.detectCardNetwork = detectCardNetwork;
exports.sanitizeHelpUrl = sanitizeHelpUrl;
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
 * Helper to generate a complete LocaleLabel object for configured locales.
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
 * Normalize a single field value (e.g. uppercasing fields with `autoCapitalize: "characters"`).
 */
function normalizeFieldValue(field, value) {
    if (field?.autoCapitalize === "characters" && typeof value === "string") {
        return value.toUpperCase();
    }
    return value;
}
/**
 * Normalize all answers for a given module (preserving object identity when unchanged).
 */
function normalizeAnswersForModule(schema, moduleKey, answers) {
    const mod = moduleKey ? schema.modules[moduleKey] : null;
    if (!mod)
        return answers;
    let changed = false;
    const next = { ...answers };
    for (const [stepKey, val] of Object.entries(answers)) {
        const match = stepKey.match(/^(.+)__iter_(\d+)$/);
        const baseKey = match ? match[1] : stepKey;
        const field = mod.fields[baseKey];
        const normalized = normalizeFieldValue(field, val);
        if (normalized !== val) {
            next[stepKey] = normalized;
            changed = true;
        }
    }
    return changed ? next : answers;
}
/**
 * Detect card network metadata from a card number string.
 */
function detectCardNetwork(value) {
    const d = value.replace(/[\s-]/g, "");
    if (d.length === 0)
        return null;
    const n2 = parseInt(d.slice(0, 2), 10);
    const n3 = parseInt(d.slice(0, 3), 10);
    const n4 = parseInt(d.slice(0, 4), 10);
    const n6 = parseInt(d.slice(0, 6), 10);
    if (n2 === 34 || n2 === 37)
        return { name: "Amex", icon: "AMEX" };
    if (d[0] === "4")
        return { name: "Visa", icon: "VISA" };
    if ((n2 >= 51 && n2 <= 55) || (n4 >= 2221 && n4 <= 2720)) {
        return { name: "Mastercard", icon: "MC" };
    }
    if (n4 === 6521 || n4 === 6522 || (n2 === 60 && n4 !== 6011) || n2 === 81 || n2 === 82 || d.startsWith("508")) {
        return { name: "RuPay", icon: "RUPAY" };
    }
    if (n4 === 6011 || n2 === 65 || n2 === 64 || (n6 >= 622126 && n6 <= 622925)) {
        return { name: "Discover", icon: "DISC" };
    }
    if (n2 === 36 || n2 === 38 || (n3 >= 300 && n3 <= 305)) {
        return { name: "Diners Club", icon: "DC" };
    }
    return null;
}
/**
 * Validate external/relative help URLs before rendering links or launching URLs.
 */
function sanitizeHelpUrl(url) {
    const trimmed = url.trim();
    if (!trimmed)
        return null;
    if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
        return trimmed;
    }
    try {
        const parsed = new URL(trimmed);
        if (parsed.protocol === "http:" || parsed.protocol === "https:") {
            return trimmed;
        }
    }
    catch {
        return null;
    }
    return null;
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
 * Extract an actionable error message from a thrown or rejected submission error.
 * Never throws so callers inside async `catch` blocks always receive a safe string.
 */
function extractErrorMessage(error, fallbackMessage = "Submission failed. Please try again.") {
    try {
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
        if (error &&
            typeof error === "object" &&
            "message" in error &&
            typeof error.message === "string") {
            const msg = error.message.trim();
            if (msg)
                return msg;
        }
    }
    catch {
        return fallbackMessage;
    }
    return fallbackMessage;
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
                    return String(value);
                }
                return new Intl.NumberFormat(display.numberLocale ?? lang, {
                    style: "currency",
                    currency: display.currencyCode,
                    minimumFractionDigits: options.currencyFractionDigits ?? 2,
                }).format(num);
            }
            case "rate": {
                const base = display.baseCurrencyCode ??
                    (display.baseCurrencyField ? answers[display.baseCurrencyField] : undefined);
                const quote = display.quoteCurrencyCode ?? display.currencyCode;
                if (!quote) {
                    throw new Error('DisplayConfig with format "rate" requires quoteCurrencyCode (or currencyCode).');
                }
                if (!base) {
                    return "—";
                }
                const num = Number(value);
                if (!Number.isFinite(num)) {
                    return String(value);
                }
                return `1 ${base} = ${num.toFixed(options.rateDecimals ?? 4)} ${quote}`;
            }
            case "number": {
                const num = Number(value);
                const prefixRaw = display.prefixField
                    ? answers[display.prefixField]
                    : display.prefix
                        ? getLocalizedText(display.prefix, lang)
                        : undefined;
                const prefixStr = prefixRaw !== undefined && prefixRaw !== null && String(prefixRaw).trim() !== ""
                    ? String(prefixRaw).trim()
                    : "";
                if (!Number.isFinite(num)) {
                    return String(value);
                }
                const formattedNum = num.toLocaleString(display.numberLocale ?? lang, options.numberFractionDigits !== undefined
                    ? { minimumFractionDigits: options.numberFractionDigits }
                    : undefined);
                return prefixStr ? `${prefixStr} ${formattedNum}` : formattedNum;
            }
            case "text":
                return resolveLabel ? resolveLabel(key, value) : String(value);
        }
    }
    return resolveLabel ? resolveLabel(key, value) : String(value);
}
//# sourceMappingURL=utils.js.map