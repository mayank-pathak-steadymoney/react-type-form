"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolveOptions = resolveOptions;
exports.getLocalizedText = getLocalizedText;
exports.createLocaleLabel = createLocaleLabel;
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
function createLocaleLabel(enValue = "", locales = ["en", "hi", "mr", "gu", "ta"], existing) {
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
//# sourceMappingURL=utils.js.map