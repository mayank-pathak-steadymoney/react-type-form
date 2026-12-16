import type { ModuleConfig, CalculationFunction } from "./types";
/**
 * Multi-pass (3-pass) resolution of calculated field values.
 * Handles dependency chains without infinite loops while ignoring currently hidden inputs.
 */
export declare function resolveCalculatedValues(moduleConfig: ModuleConfig | null | undefined, userAnswers: Record<string, any>, calculationsRegistry?: Record<string, CalculationFunction>): Record<string, any>;
/**
 * Resolve dynamic descriptions (CalculationConfig-shaped field.description).
 */
export declare function resolveDescriptions(moduleConfig: ModuleConfig | null | undefined, userAnswers: Record<string, any>, calculatedValues: Record<string, any>, calculationsRegistry?: Record<string, CalculationFunction>): Record<string, string>;
//# sourceMappingURL=calculations.d.ts.map