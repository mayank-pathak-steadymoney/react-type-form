"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolveCalculatedValues = resolveCalculatedValues;
exports.resolveDescriptions = resolveDescriptions;
const visibility_1 = require("./visibility");
/**
 * Multi-pass (3-pass) resolution of calculated field values.
 * Handles dependency chains without infinite loops while ignoring currently hidden inputs.
 */
function resolveCalculatedValues(moduleConfig, userAnswers, calculationsRegistry = {}) {
    if (!moduleConfig)
        return {};
    const computed = {};
    const allValues = (0, visibility_1.filterVisibleAnswers)(moduleConfig, userAnswers);
    for (let pass = 0; pass < 3; pass++) {
        for (const [key, field] of Object.entries(moduleConfig.fields)) {
            if (!field.calculation)
                continue;
            const rule = calculationsRegistry[field.calculation.rule];
            if (!rule)
                continue;
            const inputs = {};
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
function resolveDescriptions(moduleConfig, userAnswers, calculatedValues, calculationsRegistry = {}) {
    if (!moduleConfig)
        return {};
    const descriptions = {};
    const allValues = { ...userAnswers, ...calculatedValues };
    for (const [key, field] of Object.entries(moduleConfig.fields)) {
        if (field.description &&
            typeof field.description === "object" &&
            "rule" in field.description) {
            const rule = calculationsRegistry[field.description.rule];
            if (!rule)
                continue;
            const inputs = {};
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
//# sourceMappingURL=calculations.js.map