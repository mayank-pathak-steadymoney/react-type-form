import type { VisibilityConfig, CompoundVisibilityConfig, ModuleConfig, RepeatableSegmentConfig, SchemaConfig, DisplayConfig, FieldConfig, Locale, LocaleLabel, SuccessScreenConfig } from "./types";
type VisibilityCondition = VisibilityConfig | CompoundVisibilityConfig;
/**
 * Evaluate a visibility condition (simple or compound) against the current
 * answer set. Returns `true` if the field should be visible.
 */
export declare function evaluateVisibility(condition: VisibilityCondition, answers: Record<string, any>): boolean;
/**
 * Build an iteration-scoped view of answers so `visibleIf` inside repeatable segment
 * iterations `i >= 1` evaluates against that iteration's own answers rather than iteration 0.
 */
export declare function buildIterationScopedAnswers(answers: Record<string, any>, seg: RepeatableSegmentConfig, suffix: string): Record<string, any>;
/**
 * Expand the module's ordered steps, resolving `$repeatableSegment` references
 * into their dynamic sequences based on the current answers.
 */
export declare function getActiveSteps(moduleConfig: ModuleConfig, answers: Record<string, any>): string[];
/**
 * Given a potentially-suffixed step key (e.g., "existingLoanType__iter_2"),
 * returns the base field key ("existingLoanType") and iteration index (2).
 */
export declare function parseIteratedKey(stepKey: string): {
    baseKey: string;
    iteration: number;
};
/**
 * Resolves the localized question label for a step, applying repeatable segment
 * iteration prefixes configured on the schema when applicable.
 */
export declare function formatStepLabel(moduleConfig: ModuleConfig | null | undefined, stepKey: string | null, field: FieldConfig | null, lang: Locale): string;
/**
 * Resolves a human-readable display label for an option/object answer value.
 */
export declare function resolveFieldDisplayLabel(schema: SchemaConfig, moduleConfig: ModuleConfig | null | undefined, key: string, value: any, lang: Locale): string;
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
export declare function resolveReceiptFields(params: {
    configFields: SuccessScreenConfig["receiptFields"];
    requestedFields?: string[];
    activeSteps?: string[];
    moduleConfig?: ModuleConfig | null;
}): ResolvedReceiptRow[];
/**
 * Collects grouped iteration arrays (`__rs_<segKey>`) from active steps and answers.
 */
export declare function collectRepeatableSegmentData(moduleConfig: ModuleConfig | null | undefined, answers: Record<string, any>, activeSteps: string[]): Record<string, Record<string, any>[]>;
/**
 * Filters answers to remove `__skippedUploads`, any fields hidden by `visibleIf`
 * (including cascading dependencies and iteration-scoped rules), and stale
 * repeatable segment iterations/grouped payloads, preserving prefilled values in state.
 */
export declare function filterVisibleAnswers(moduleConfig: ModuleConfig | null | undefined, answers: Record<string, any>): Record<string, any>;
export {};
//# sourceMappingURL=visibility.d.ts.map