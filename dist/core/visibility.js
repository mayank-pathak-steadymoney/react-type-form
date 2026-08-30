"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.evaluateVisibility = evaluateVisibility;
exports.getActiveSteps = getActiveSteps;
exports.parseIteratedKey = parseIteratedKey;
const types_1 = require("./types");
/** Type guard: compound conditions have `and` or `or` arrays. */
function isCompound(condition) {
    return "and" in condition || "or" in condition;
}
/** Evaluate a single-field visibility condition against current answers. */
function evaluateSingle(condition, answers) {
    const answer = answers[condition.field];
    switch (condition.operator) {
        case "equals":
            return answer === condition.value;
        case "notEquals":
            return answer !== condition.value;
        case "in":
            return Array.isArray(condition.value) && condition.value.includes(answer);
        case "notIn":
            return (Array.isArray(condition.value) && !condition.value.includes(answer));
        case "contains":
            return String(answer ?? "").includes(String(condition.value));
        default:
            return true;
    }
}
/**
 * Evaluate a visibility condition (simple or compound) against the current
 * answer set. Returns `true` if the field should be visible.
 */
function evaluateVisibility(condition, answers) {
    if (isCompound(condition)) {
        if (condition.and) {
            return condition.and.every((c) => evaluateSingle(c, answers));
        }
        if (condition.or) {
            return condition.or.some((c) => evaluateSingle(c, answers));
        }
        return true;
    }
    return evaluateSingle(condition, answers);
}
// ─── Repeatable-Segment-Aware Step Expansion ─────────────────────────────────
/**
 * Expand the module's ordered steps, resolving `$repeatableSegment` references
 * into their dynamic sequences based on the current answers.
 */
function getActiveSteps(moduleConfig, answers) {
    const { steps, fields, repeatableSegments } = moduleConfig;
    const result = [];
    for (const entry of steps) {
        if ((0, types_1.isRepeatableSegmentRef)(entry)) {
            const segKey = entry.$repeatableSegment;
            const seg = repeatableSegments?.[segKey];
            if (!seg)
                continue;
            // Check visibleIf on the gate field itself (if first iteration is not mandatory)
            if (!seg.isFirstIterationMandatory) {
                const gateField = fields[seg.gateField];
                if (gateField?.visibleIf &&
                    !evaluateVisibility(gateField.visibleIf, answers)) {
                    continue;
                }
            }
            const maxIt = seg.maxIterations ?? Infinity;
            for (let i = 0; i < maxIt; i++) {
                if (i === 0 && !seg.isFirstIterationMandatory) {
                    result.push(seg.gateField);
                    const gateAnswer = answers[seg.gateField];
                    if (gateAnswer !== seg.continueValue) {
                        break;
                    }
                }
                if (i > 0) {
                    const prevSuffix = i - 1 === 0 ? "" : `__iter_${i - 1}`;
                    const prevLoopGate = seg.loopGateField ?? seg.gateField;
                    const loopGateKey = `${prevLoopGate}${prevSuffix}`;
                    const loopAnswer = answers[loopGateKey];
                    if (loopAnswer !== seg.continueValue) {
                        break;
                    }
                }
                const suffix = i === 0 ? "" : `__iter_${i}`;
                let isIterationFullyAnswered = true;
                for (const stepKey of seg.steps) {
                    const suffixedKey = `${stepKey}${suffix}`;
                    const baseField = fields[stepKey];
                    if (!baseField)
                        continue;
                    if (baseField.visibleIf &&
                        !evaluateVisibility(baseField.visibleIf, answers)) {
                        continue;
                    }
                    result.push(suffixedKey);
                    if (answers[suffixedKey] === undefined) {
                        isIterationFullyAnswered = false;
                    }
                }
                if (!isIterationFullyAnswered) {
                    break;
                }
                if (i + 1 < maxIt) {
                    const loopGate = seg.loopGateField ?? seg.gateField;
                    const loopGateKey = `${loopGate}${suffix}`;
                    result.push(loopGateKey);
                    if (answers[loopGateKey] === undefined) {
                        break;
                    }
                }
            }
        }
        else {
            const field = fields[entry];
            if (!field)
                continue;
            if (field.visibleIf && !evaluateVisibility(field.visibleIf, answers)) {
                continue;
            }
            result.push(entry);
        }
    }
    return result;
}
// ─── Utility: Extract Base Field Key ─────────────────────────────────────────
/**
 * Given a potentially-suffixed step key (e.g., "existingLoanType__iter_2"),
 * returns the base field key ("existingLoanType") and iteration index (2).
 */
function parseIteratedKey(stepKey) {
    const match = stepKey.match(/^(.+)__iter_(\d+)$/);
    if (match) {
        return { baseKey: match[1], iteration: parseInt(match[2], 10) };
    }
    return { baseKey: stepKey, iteration: 0 };
}
//# sourceMappingURL=visibility.js.map