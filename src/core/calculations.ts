import type { ModuleConfig, CalculationFunction } from "./types";
import { filterVisibleAnswers } from "./visibility";

/**
 * Multi-pass (3-pass) resolution of calculated field values.
 * Handles dependency chains without infinite loops while ignoring currently hidden inputs.
 */
export function resolveCalculatedValues(
  moduleConfig: ModuleConfig | null | undefined,
  userAnswers: Record<string, any>,
  calculationsRegistry: Record<string, CalculationFunction> = {}
): Record<string, any> {
  if (!moduleConfig) return {};
  const computed: Record<string, any> = {};
  const allValues = filterVisibleAnswers(moduleConfig, userAnswers);

  for (let pass = 0; pass < 3; pass++) {
    for (const [key, field] of Object.entries(moduleConfig.fields)) {
      if (!field.calculation) continue;
      const rule = calculationsRegistry[field.calculation.rule];
      if (!rule) continue;

      const inputs: Record<string, any> = {};
      for (const inputKey of field.calculation.inputs) {
        inputs[inputKey] = allValues[inputKey];
      }

      const result = rule(inputs);
      if (result !== undefined) {
        computed[key] = result;
        allValues[key] = result;
      }
    }
  }
  return computed;
}

/**
 * Resolve dynamic descriptions (CalculationConfig-shaped field.description).
 */
export function resolveDescriptions(
  moduleConfig: ModuleConfig | null | undefined,
  userAnswers: Record<string, any>,
  calculatedValues: Record<string, any>,
  calculationsRegistry: Record<string, CalculationFunction> = {}
): Record<string, string> {
  if (!moduleConfig) return {};
  const descriptions: Record<string, string> = {};
  const allValues = { ...userAnswers, ...calculatedValues };

  for (const [key, field] of Object.entries(moduleConfig.fields)) {
    if (
      field.description &&
      typeof field.description === "object" &&
      "rule" in field.description
    ) {
      const rule = calculationsRegistry[field.description.rule];
      if (!rule) continue;

      const inputs: Record<string, any> = {};
      for (const inputKey of field.description.inputs) {
        inputs[inputKey] = allValues[inputKey];
      }

      const result = rule(inputs);
      if (result !== undefined && result !== null) {
        descriptions[key] = String(result);
      }
    }
  }
  return descriptions;
}
