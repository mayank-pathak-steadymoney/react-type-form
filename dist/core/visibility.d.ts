import type { VisibilityConfig, CompoundVisibilityConfig, ModuleConfig } from "./types";
type VisibilityCondition = VisibilityConfig | CompoundVisibilityConfig;
/**
 * Evaluate a visibility condition (simple or compound) against the current
 * answer set. Returns `true` if the field should be visible.
 */
export declare function evaluateVisibility(condition: VisibilityCondition, answers: Record<string, any>): boolean;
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
export {};
//# sourceMappingURL=visibility.d.ts.map