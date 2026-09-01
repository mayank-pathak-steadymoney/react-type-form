import type { SchemaConfig } from "./types";
/**
 * Pure function: filters schema steps to only include requested fields,
 * automatically preserving gate fields for repeatable segments.
 */
export declare function filterSchemaByRequestedFields(rawSchema: SchemaConfig, requestedFields?: string[]): SchemaConfig;
/**
 * React hook: memoizes the filtered schema based on rawSchema and requestedFields.
 */
export declare function useSchema(rawSchema: SchemaConfig, requestedFields?: string[]): SchemaConfig;
//# sourceMappingURL=schema.d.ts.map