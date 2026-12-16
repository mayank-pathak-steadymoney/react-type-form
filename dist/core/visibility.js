"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.evaluateVisibility = evaluateVisibility;
exports.buildIterationScopedAnswers = buildIterationScopedAnswers;
exports.getActiveSteps = getActiveSteps;
exports.parseIteratedKey = parseIteratedKey;
exports.formatStepLabel = formatStepLabel;
exports.resolveFieldDisplayLabel = resolveFieldDisplayLabel;
exports.resolveReceiptFields = resolveReceiptFields;
exports.collectRepeatableSegmentData = collectRepeatableSegmentData;
exports.filterVisibleAnswers = filterVisibleAnswers;
const utils_1 = require("./utils");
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
 * Build an iteration-scoped view of answers so `visibleIf` inside repeatable segment
 * iterations `i >= 1` evaluates against that iteration's own answers rather than iteration 0.
 */
function buildIterationScopedAnswers(answers, seg, suffix) {
    if (!suffix)
        return answers;
    const scoped = { ...answers };
    for (const stepKey of seg.steps) {
        const suffixedKey = `${stepKey}${suffix}`;
        if (suffixedKey in answers && answers[suffixedKey] !== undefined) {
            scoped[stepKey] = answers[suffixedKey];
        }
        else {
            delete scoped[stepKey];
        }
    }
    return scoped;
}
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
                const scopedAnswers = suffix
                    ? buildIterationScopedAnswers(answers, seg, suffix)
                    : answers;
                let isIterationFullyAnswered = true;
                for (const stepKey of seg.steps) {
                    const suffixedKey = `${stepKey}${suffix}`;
                    const baseField = fields[stepKey];
                    if (!baseField)
                        continue;
                    if (baseField.visibleIf &&
                        !evaluateVisibility(baseField.visibleIf, scopedAnswers)) {
                        continue;
                    }
                    result.push(suffixedKey);
                    const isOptionalSubsequent = i > 0 && Boolean(seg.optionalForSubsequentIterations?.includes(stepKey));
                    const isStepRequired = Boolean(baseField.validation?.required) && !isOptionalSubsequent;
                    if (answers[suffixedKey] === undefined && isStepRequired) {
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
/**
 * Resolves the localized question label for a step, applying repeatable segment
 * iteration prefixes configured on the schema when applicable.
 */
function formatStepLabel(moduleConfig, stepKey, field, lang) {
    if (!field || !stepKey)
        return "";
    const { baseKey, iteration } = parseIteratedKey(stepKey);
    const fieldLabel = (0, utils_1.getLocalizedText)(field.label, lang);
    if (moduleConfig?.repeatableSegments) {
        for (const [segKey, seg] of Object.entries(moduleConfig.repeatableSegments)) {
            if (seg.steps.includes(baseKey)) {
                if (iteration === 0 && seg.omitFirstIterationLabel) {
                    return fieldLabel;
                }
                if (iteration > 0 && seg.subsequentIterationLabelPrefix) {
                    const prefix = (0, utils_1.getLocalizedText)(seg.subsequentIterationLabelPrefix, lang).trim();
                    return prefix ? `${prefix} ${fieldLabel}` : fieldLabel;
                }
                const receiptConfig = moduleConfig.submission?.successScreen?.repeatableSegmentReceipts?.find((r) => r.segmentKey === segKey);
                const segmentLabel = receiptConfig?.iterationLabel
                    ? (0, utils_1.getLocalizedText)(receiptConfig.iterationLabel, lang)
                    : segKey.replace(/([A-Z])/g, " $1").trim();
                return `[${segmentLabel} #${iteration + 1}] ${fieldLabel}`;
            }
        }
    }
    return fieldLabel;
}
/**
 * Resolves a human-readable display label for an option/object answer value.
 */
function resolveFieldDisplayLabel(schema, moduleConfig, key, value, lang) {
    if (!moduleConfig)
        return String(value ?? "");
    const { baseKey } = parseIteratedKey(key);
    const field = moduleConfig.fields[baseKey];
    if (!field)
        return String(value ?? "");
    if (value && typeof value === "object" && "name" in value) {
        return value.name;
    }
    if (field.type === "dropdown" ||
        field.type === "choice" ||
        field.type === "tab") {
        const options = (0, utils_1.resolveOptions)(field, schema.sharedOptions);
        const option = options.find((o) => o.value === value);
        return option ? (0, utils_1.getLocalizedText)(option.label, lang) : String(value ?? "");
    }
    return String(value ?? "");
}
/**
 * Resolves rows for ReceiptScreen: when scoped via `requestedFields`, displays the
 * submitted active steps rather than static `receiptFields`.
 */
function resolveReceiptFields(params) {
    const { configFields, requestedFields, activeSteps, moduleConfig } = params;
    if (requestedFields && requestedFields.length > 0 && moduleConfig && activeSteps) {
        const rows = [];
        for (const stepKey of activeSteps) {
            const { baseKey } = parseIteratedKey(stepKey);
            const field = moduleConfig.fields[baseKey];
            if (!field)
                continue;
            rows.push({
                key: stepKey,
                label: field.label,
                display: field.display,
                fieldType: field.type,
            });
        }
        return rows;
    }
    return configFields.map((rf) => {
        const { baseKey } = parseIteratedKey(rf.key);
        return {
            key: rf.key,
            label: rf.label,
            display: rf.display,
            fieldType: moduleConfig?.fields[baseKey]?.type,
        };
    });
}
/**
 * Collects grouped iteration arrays (`__rs_<segKey>`) from active steps and answers.
 */
function collectRepeatableSegmentData(moduleConfig, answers, activeSteps) {
    const result = {};
    if (!moduleConfig?.repeatableSegments)
        return result;
    const activeSet = new Set(activeSteps);
    const activeSegments = new Set();
    for (const entry of moduleConfig.steps) {
        if ((0, types_1.isRepeatableSegmentRef)(entry)) {
            activeSegments.add(entry.$repeatableSegment);
        }
    }
    for (const [segKey, seg] of Object.entries(moduleConfig.repeatableSegments)) {
        if (!activeSegments.has(segKey))
            continue;
        const iterationsInSteps = new Set();
        for (const stepKey of activeSteps) {
            const { baseKey, iteration } = parseIteratedKey(stepKey);
            if (seg.steps.includes(baseKey)) {
                iterationsInSteps.add(iteration);
            }
        }
        const sortedIterations = Array.from(iterationsInSteps).sort((a, b) => a - b);
        const collected = [];
        for (const iter of sortedIterations) {
            const suffix = iter === 0 ? "" : `__iter_${iter}`;
            const iterData = {};
            for (const stepKey of seg.steps) {
                const suffixedKey = `${stepKey}${suffix}`;
                if (activeSet.has(suffixedKey) && answers[suffixedKey] !== undefined) {
                    iterData[stepKey] = answers[suffixedKey];
                }
            }
            if (Object.keys(iterData).length > 0) {
                collected.push(iterData);
            }
        }
        if (collected.length > 0) {
            result[`__rs_${segKey}`] = collected;
        }
    }
    return result;
}
/**
 * Filters answers to remove `__skippedUploads`, any fields hidden by `visibleIf`
 * (including cascading dependencies and iteration-scoped rules), and stale
 * repeatable segment iterations/grouped payloads, preserving prefilled values in state.
 */
function filterVisibleAnswers(moduleConfig, answers) {
    const filtered = { ...answers };
    delete filtered.__skippedUploads;
    if (!moduleConfig)
        return filtered;
    const activeSegments = new Set();
    for (const entry of moduleConfig.steps) {
        if ((0, types_1.isRepeatableSegmentRef)(entry)) {
            activeSegments.add(entry.$repeatableSegment);
        }
    }
    const stepToSegment = new Map();
    if (moduleConfig.repeatableSegments) {
        for (const seg of Object.values(moduleConfig.repeatableSegments)) {
            for (const stepKey of seg.steps) {
                stepToSegment.set(stepKey, seg);
            }
        }
    }
    let changed = true;
    while (changed) {
        changed = false;
        for (const key of Object.keys(filtered)) {
            if (key.startsWith("__"))
                continue;
            const { baseKey, iteration } = parseIteratedKey(key);
            const field = moduleConfig.fields[baseKey];
            if (!field?.visibleIf)
                continue;
            const seg = stepToSegment.get(baseKey);
            const suffix = iteration === 0 ? "" : `__iter_${iteration}`;
            const evalAnswers = seg && suffix ? buildIterationScopedAnswers(filtered, seg, suffix) : filtered;
            if (!evaluateVisibility(field.visibleIf, evalAnswers)) {
                delete filtered[key];
                changed = true;
            }
        }
    }
    const activeSteps = getActiveSteps(moduleConfig, filtered);
    const activeStepSet = new Set(activeSteps);
    if (moduleConfig.repeatableSegments) {
        for (const [segKey, seg] of Object.entries(moduleConfig.repeatableSegments)) {
            if (!activeSegments.has(segKey))
                continue;
            for (const key of Object.keys(filtered)) {
                if (key.startsWith("__"))
                    continue;
                const { baseKey, iteration } = parseIteratedKey(key);
                if (seg.steps.includes(baseKey) && !activeStepSet.has(key)) {
                    delete filtered[key];
                    continue;
                }
                if ((baseKey === seg.loopGateField ||
                    (baseKey === seg.gateField && (iteration > 0 || !seg.isFirstIterationMandatory))) &&
                    !activeStepSet.has(key)) {
                    delete filtered[key];
                }
            }
        }
        const segData = collectRepeatableSegmentData(moduleConfig, filtered, activeSteps);
        for (const segKey of Object.keys(moduleConfig.repeatableSegments)) {
            if (!activeSegments.has(segKey))
                continue;
            const rsKey = `__rs_${segKey}`;
            if (segData[rsKey]) {
                filtered[rsKey] = segData[rsKey];
            }
            else {
                delete filtered[rsKey];
            }
        }
    }
    return filtered;
}
//# sourceMappingURL=visibility.js.map