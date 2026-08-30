import type { FieldConfig, OptionConfig, LocaleLable, Locale } from "./types";

/**
 * Resolve a field's selectable options.
 *
 * Options may be defined inline on the field (`field.options`) or referenced
 * from a shared pool via `field.optionsSource`. Returns an empty array when
 * neither source provides options.
 */
export function resolveOptions(
  field: FieldConfig,
  sharedOptions?: Record<string, OptionConfig[]>
): OptionConfig[] {
  if (field.options) return field.options;
  if (field.optionsSource && sharedOptions?.[field.optionsSource]) {
    return sharedOptions[field.optionsSource];
  }
  return [];
}

/**
 * Extract localized text for a field that can be a string or a localized map.
 */
export function getLocalizedText(
  value: any,
  lang: Locale = "en"
): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value;
  if (typeof value === "object") {
    return value[lang] || value["en"] || "";
  }
  return String(value);
}

/**
 * Helper to generate a complete LocaleLable object for configured locales.
 */
export function createLocaleLabel(
  enValue: string = "",
  locales: Locale[] = ["en", "hi", "mr", "gu", "ta"],
  existing?: Partial<LocaleLable>
): LocaleLable {
  const result: Record<string, string> = {};
  for (const locale of locales) {
    if (locale === "en") {
      result.en = existing?.en || enValue;
    } else {
      result[locale] = existing?.[locale] || "";
    }
  }
  return result as LocaleLable;
}
