"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.luhn = luhn;
exports.validateField = validateField;
const utils_1 = require("./utils");
// ─── Luhn Algorithm (ISO/IEC 7812) ──────────────────────────────────────────
/**
 * Validates a card number using the Luhn checksum algorithm.
 * Strips spaces/dashes before checking.
 * Returns `true` if the number passes the Luhn check.
 */
function luhn(raw) {
    const digits = raw.replace(/[\s-]/g, "");
    // Must be all digits and between 13-19 characters (ISO/IEC 7812)
    if (!/^\d{13,19}$/.test(digits))
        return false;
    let sum = 0;
    let double = false;
    // Walk right-to-left
    for (let i = digits.length - 1; i >= 0; i--) {
        let digit = parseInt(digits[i], 10);
        if (double) {
            digit *= 2;
            if (digit > 9)
                digit -= 9;
        }
        sum += digit;
        double = !double;
    }
    return sum % 10 === 0;
}
// ─── Generic Validation Engine ──────────────────────────────────────────────
/**
 * Validate a field value against its ValidationConfig.
 * Returns an error message string if validation fails, or `null` if valid.
 */
function validateField(config, value, validatorsRegistry = {}, fieldType, lang = "en", t) {
    const getMsg = (key, defaultMsg, params) => {
        let msg = t?.typeform?.validation?.[key] || defaultMsg;
        if (params) {
            for (const [pKey, pVal] of Object.entries(params)) {
                msg = msg.replace(new RegExp(`\\{${pKey}\\}`, "g"), String(pVal));
            }
        }
        return msg;
    };
    if (!config) {
        if (fieldType === "card") {
            if (value === null || value === undefined || String(value).trim() === "") {
                return null;
            }
            if (!luhn(String(value))) {
                return getMsg("luhn", "Invalid card number");
            }
        }
        if (fieldType === "date") {
            if (value === null || value === undefined || String(value).trim() === "") {
                return null;
            }
            const valStr = String(value).trim();
            const dateRegex = /^(\d{2})\/(\d{2})\/(\d{4})$/;
            const match = dateRegex.exec(valStr);
            if (!match) {
                return getMsg("pattern", "Please enter a valid date (DD/MM/YYYY)");
            }
            const day = parseInt(match[1], 10);
            const month = parseInt(match[2], 10);
            const year = parseInt(match[3], 10);
            if (month < 1 || month > 12 || day < 1 || day > 31 || year < 1900 || year > 2100) {
                return getMsg("pattern", "Please enter a valid date (DD/MM/YYYY)");
            }
        }
        return null;
    }
    // ── Required ───────────────────────────────────────────────────────────
    if (config.required) {
        const isEmpty = value === null ||
            value === undefined ||
            (Array.isArray(value) && value.length === 0) ||
            (typeof value === "string" && value.trim() === "");
        if (isEmpty) {
            return config.message?.required
                ? (0, utils_1.getLocalizedText)(config.message.required, lang)
                : getMsg("required", "This field is required");
        }
    }
    // Skip further checks if value is empty and not required
    if (value === null || value === undefined || String(value).trim() === "") {
        return null;
    }
    // ── Min (numeric) ──────────────────────────────────────────────────────
    if (config.min !== undefined) {
        const num = parseFloat(value);
        if (isNaN(num) || num < config.min) {
            return config.message?.min
                ? (0, utils_1.getLocalizedText)(config.message.min, lang)
                : getMsg("min", `Minimum amount is ${config.min}`, { min: String(config.min) });
        }
    }
    // ── Max (numeric) ──────────────────────────────────────────────────────
    if (config.max !== undefined) {
        const num = parseFloat(value);
        if (isNaN(num) || num > config.max) {
            return config.message?.max
                ? (0, utils_1.getLocalizedText)(config.message.max, lang)
                : getMsg("max", `Maximum amount is ${config.max}`, { max: String(config.max) });
        }
    }
    // ── Min Length (string) ────────────────────────────────────────────────
    if (config.minLength !== undefined) {
        const valStr = String(value);
        if (valStr.length < config.minLength) {
            return config.message?.minLength
                ? (0, utils_1.getLocalizedText)(config.message.minLength, lang)
                : getMsg("minLength", `Minimum ${config.minLength} characters required`, { minLength: String(config.minLength) });
        }
    }
    // ── Max Length (string) ────────────────────────────────────────────────
    if (config.maxLength !== undefined) {
        const valStr = String(value);
        if (valStr.length > config.maxLength) {
            return config.message?.maxLength
                ? (0, utils_1.getLocalizedText)(config.message.maxLength, lang)
                : getMsg("maxLength", `Maximum ${config.maxLength} characters allowed`, { maxLength: String(config.maxLength) });
        }
    }
    // ── Pattern (regex) ────────────────────────────────────────────────────
    if (config.pattern) {
        const regex = new RegExp(config.pattern);
        if (!regex.test(String(value))) {
            return config.message?.pattern
                ? (0, utils_1.getLocalizedText)(config.message.pattern, lang)
                : getMsg("pattern", "Invalid format");
        }
    }
    // ── Date (built-in for "date" type fields) ─────────────────────────────
    if (fieldType === "date") {
        const valStr = String(value).trim();
        const dateRegex = /^(\d{2})\/(\d{2})\/(\d{4})$/;
        const match = dateRegex.exec(valStr);
        if (!match) {
            return config.message?.pattern
                ? (0, utils_1.getLocalizedText)(config.message.pattern, lang)
                : getMsg("pattern", "Please enter a valid date (DD/MM/YYYY)");
        }
        const day = parseInt(match[1], 10);
        const month = parseInt(match[2], 10);
        const year = parseInt(match[3], 10);
        if (month < 1 || month > 12 || day < 1 || day > 31 || year < 1900 || year > 2100) {
            return config.message?.pattern
                ? (0, utils_1.getLocalizedText)(config.message.pattern, lang)
                : getMsg("pattern", "Please enter a valid date (DD/MM/YYYY)");
        }
    }
    // ── Card / Luhn (built-in for "card" type fields) ─────────────────────
    if (fieldType === "card") {
        if (!luhn(String(value))) {
            return config.message?.luhn
                ? (0, utils_1.getLocalizedText)(config.message.luhn, lang)
                : getMsg("luhn", "Invalid card number");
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
                            ? (0, utils_1.getLocalizedText)(config.message.maxFileSize, lang)
                            : getMsg("maxFileSize", `${file.name || 'File'} exceeds max size of ${config.maxFileSize}MB`, {
                                name: file.name || "File",
                                size: String(config.maxFileSize),
                            });
                    }
                }
            }
        }
        if (config.maxFiles !== undefined && value.length > config.maxFiles) {
            return config.message?.maxFiles
                ? (0, utils_1.getLocalizedText)(config.message.maxFiles, lang)
                : getMsg("maxFiles", `Maximum ${config.maxFiles} files allowed`, { max: String(config.maxFiles) });
        }
    }
    // ── Custom Validator ───────────────────────────────────────────────────
    if (config.customValidator) {
        const validator = validatorsRegistry[config.customValidator];
        if (validator && !validator(value)) {
            return config.message?.customValidator
                ? (0, utils_1.getLocalizedText)(config.message.customValidator, lang)
                : getMsg("customValidator", "Validation failed");
        }
    }
    return null;
}
//# sourceMappingURL=validation.js.map