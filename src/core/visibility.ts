import { getLocalizedText, resolveOptions } from "./utils";
import type {
  VisibilityConfig,
  CompoundVisibilityConfig,
  ModuleConfig,
  RepeatableSegmentConfig,
  SchemaConfig,
  DisplayConfig,
  FieldConfig,
  Locale,
  LocaleLabel,
  SuccessScreenConfig,
} from "./types";
import { isRepeatableSegmentRef } from "./types";

// ─── Visibility Evaluator ───────────────────────────────────────────────────

type VisibilityCondition = VisibilityConfig | CompoundVisibilityConfig;

/** Type guard: compound conditions have `and` or `or` arrays. */
function isCompound(
  condition: VisibilityCondition
): condition is CompoundVisibilityConfig {
  return "and" in condition || "or" in condition;
}

/** Evaluate a single-field visibility condition against current answers. */
function evaluateSingle(
  condition: VisibilityConfig,
  answers: Record<string, any>
): boolean {
  const answer = answers[condition.field];

  switch (condition.operator) {
    case "equals":
      return answer === condition.value;
    case "notEquals":
      return answer !== condition.value;
    case "in":
      return Array.isArray(condition.value) && condition.value.includes(answer);
    case "notIn":
      return (
        Array.isArray(condition.value) && !condition.value.includes(answer)
      );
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
export function evaluateVisibility(
  condition: VisibilityCondition,
  answers: Record<string, any>
): boolean {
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
export function buildIterationScopedAnswers(
  answers: Record<string, any>,
  seg: RepeatableSegmentConfig,
  suffix: string
): Record<string, any> {
  if (!suffix) return answers;
  const scoped: Record<string, any> = { ...answers };
  for (const stepKey of seg.steps) {
    const suffixedKey = `${stepKey}${suffix}`;
    if (suffixedKey in answers && answers[suffixedKey] !== undefined) {
      scoped[stepKey] = answers[suffixedKey];
    } else {
      delete scoped[stepKey];
    }
  }
  return scoped;
}

/**
 * Expand the module's ordered steps, resolving `$repeatableSegment` references
 * into their dynamic sequences based on the current answers.
 */
export function getActiveSteps(
  moduleConfig: ModuleConfig,
  answers: Record<string, any>
): string[] {
  const { steps, fields, repeatableSegments } = moduleConfig;
  const result: string[] = [];

  for (const entry of steps) {
    if (isRepeatableSegmentRef(entry)) {
      const segKey = entry.$repeatableSegment;
      const seg = repeatableSegments?.[segKey];
      if (!seg) continue;

      // Check visibleIf on the gate field itself (if first iteration is not mandatory)
      if (!seg.isFirstIterationMandatory) {
        const gateField = fields[seg.gateField];
        if (
          gateField?.visibleIf &&
          !evaluateVisibility(gateField.visibleIf, answers)
        ) {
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
          if (!baseField) continue;

          if (
            baseField.visibleIf &&
            !evaluateVisibility(baseField.visibleIf, scopedAnswers)
          ) {
            continue;
          }

          result.push(suffixedKey);

          const isOptionalSubsequent =
            i > 0 && Boolean(seg.optionalForSubsequentIterations?.includes(stepKey));
          const isStepRequired =
            Boolean(baseField.validation?.required) && !isOptionalSubsequent;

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
    } else {
      const field = fields[entry];
      if (!field) continue;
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
export function parseIteratedKey(stepKey: string): {
  baseKey: string;
  iteration: number;
} {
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
export function formatStepLabel(
  moduleConfig: ModuleConfig | null | undefined,
  stepKey: string | null,
  field: FieldConfig | null,
  lang: Locale
): string {
  if (!field || !stepKey) return "";
  const { baseKey, iteration } = parseIteratedKey(stepKey);
  const fieldLabel = getLocalizedText(field.label, lang);

  if (moduleConfig?.repeatableSegments) {
    for (const [segKey, seg] of Object.entries(moduleConfig.repeatableSegments)) {
      if (seg.steps.includes(baseKey)) {
        if (iteration === 0 && seg.omitFirstIterationLabel) {
          return fieldLabel;
        }
        if (iteration > 0 && seg.subsequentIterationLabelPrefix) {
          const prefix = getLocalizedText(seg.subsequentIterationLabelPrefix, lang).trim();
          return prefix ? `${prefix} ${fieldLabel}` : fieldLabel;
        }
        const receiptConfig =
          moduleConfig.submission?.successScreen?.repeatableSegmentReceipts?.find(
            (r) => r.segmentKey === segKey
          );
        const segmentLabel = receiptConfig?.iterationLabel
          ? getLocalizedText(receiptConfig.iterationLabel, lang)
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
export function resolveFieldDisplayLabel(
  schema: SchemaConfig,
  moduleConfig: ModuleConfig | null | undefined,
  key: string,
  value: any,
  lang: Locale
): string {
  if (!moduleConfig) return String(value ?? "");
  const { baseKey } = parseIteratedKey(key);
  const field = moduleConfig.fields[baseKey];
  if (!field) return String(value ?? "");

  if (value && typeof value === "object" && "name" in value) {
    return value.name;
  }

  if (
    field.type === "dropdown" ||
    field.type === "choice" ||
    field.type === "tab"
  ) {
    const options = resolveOptions(field, schema.sharedOptions);
    const option = options.find((o) => o.value === value);
    return option ? getLocalizedText(option.label, lang) : String(value ?? "");
  }
  return String(value ?? "");
}

export interface ResolvedReceiptRow {
  key: string;
  label: LocaleLabel;
  display?: DisplayConfig;
  fieldType?: FieldConfig["type"];
}

/**
 * Resolves rows for ReceiptScreen: when scoped via `requestedFields`, displays the
 * submitted active steps rather than static `receiptFields`.
 */
export function resolveReceiptFields(params: {
  configFields: SuccessScreenConfig["receiptFields"];
  requestedFields?: string[];
  activeSteps?: string[];
  moduleConfig?: ModuleConfig | null;
}): ResolvedReceiptRow[] {
  const { configFields, requestedFields, activeSteps, moduleConfig } = params;
  if (requestedFields && requestedFields.length > 0 && moduleConfig && activeSteps) {
    const rows: ResolvedReceiptRow[] = [];
    for (const stepKey of activeSteps) {
      const { baseKey } = parseIteratedKey(stepKey);
      const field = moduleConfig.fields[baseKey];
      if (!field) continue;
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
export function collectRepeatableSegmentData(
  moduleConfig: ModuleConfig | null | undefined,
  answers: Record<string, any>,
  activeSteps: string[]
): Record<string, Record<string, any>[]> {
  const result: Record<string, Record<string, any>[]> = {};
  if (!moduleConfig?.repeatableSegments) return result;

  const activeSet = new Set(activeSteps);
  const activeSegments = new Set<string>();
  for (const entry of moduleConfig.steps) {
    if (isRepeatableSegmentRef(entry)) {
      activeSegments.add(entry.$repeatableSegment);
    }
  }

  for (const [segKey, seg] of Object.entries(moduleConfig.repeatableSegments)) {
    if (!activeSegments.has(segKey)) continue;

    const iterationsInSteps = new Set<number>();
    for (const stepKey of activeSteps) {
      const { baseKey, iteration } = parseIteratedKey(stepKey);
      if (seg.steps.includes(baseKey)) {
        iterationsInSteps.add(iteration);
      }
    }

    const sortedIterations = Array.from(iterationsInSteps).sort((a, b) => a - b);
    const collected: Record<string, any>[] = [];

    for (const iter of sortedIterations) {
      const suffix = iter === 0 ? "" : `__iter_${iter}`;
      const iterData: Record<string, any> = {};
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
export function filterVisibleAnswers(
  moduleConfig: ModuleConfig | null | undefined,
  answers: Record<string, any>
): Record<string, any> {
  const filtered: Record<string, any> = { ...answers };
  delete filtered.__skippedUploads;

  if (!moduleConfig) return filtered;

  const activeSegments = new Set<string>();
  for (const entry of moduleConfig.steps) {
    if (isRepeatableSegmentRef(entry)) {
      activeSegments.add(entry.$repeatableSegment);
    }
  }

  const stepToSegment = new Map<string, RepeatableSegmentConfig>();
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
      if (key.startsWith("__")) continue;
      const { baseKey, iteration } = parseIteratedKey(key);
      const field = moduleConfig.fields[baseKey];
      if (!field?.visibleIf) continue;

      const seg = stepToSegment.get(baseKey);
      const suffix = iteration === 0 ? "" : `__iter_${iteration}`;
      const evalAnswers =
        seg && suffix ? buildIterationScopedAnswers(filtered, seg, suffix) : filtered;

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
      if (!activeSegments.has(segKey)) continue;

      for (const key of Object.keys(filtered)) {
        if (key.startsWith("__")) continue;
        const { baseKey, iteration } = parseIteratedKey(key);

        if (seg.steps.includes(baseKey) && !activeStepSet.has(key)) {
          delete filtered[key];
          continue;
        }

        if (
          (baseKey === seg.loopGateField ||
            (baseKey === seg.gateField && (iteration > 0 || !seg.isFirstIterationMandatory))) &&
          !activeStepSet.has(key)
        ) {
          delete filtered[key];
        }
      }
    }

    const segData = collectRepeatableSegmentData(moduleConfig, filtered, activeSteps);
    for (const segKey of Object.keys(moduleConfig.repeatableSegments)) {
      if (!activeSegments.has(segKey)) continue;
      const rsKey = `__rs_${segKey}`;
      if (segData[rsKey]) {
        filtered[rsKey] = segData[rsKey];
      } else {
        delete filtered[rsKey];
      }
    }
  }

  return filtered;
}
