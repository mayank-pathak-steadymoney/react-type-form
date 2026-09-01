"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.filterSchemaByRequestedFields = filterSchemaByRequestedFields;
exports.useSchema = useSchema;
const react_1 = require("react");
/**
 * Pure function: filters schema steps to only include requested fields,
 * automatically preserving gate fields for repeatable segments.
 */
function filterSchemaByRequestedFields(rawSchema, requestedFields) {
    if (!requestedFields || requestedFields.length === 0) {
        return rawSchema;
    }
    const filtered = JSON.parse(JSON.stringify(rawSchema));
    const reqSet = new Set(requestedFields);
    for (const modKey in filtered.modules) {
        const mod = filtered.modules[modKey];
        if (mod.repeatableSegments) {
            for (const segKey in mod.repeatableSegments) {
                if (reqSet.has(segKey)) {
                    const gate = mod.repeatableSegments[segKey].gateField;
                    if (gate)
                        reqSet.add(gate);
                }
            }
        }
        mod.steps = mod.steps.filter((step) => {
            if (typeof step === "string") {
                return reqSet.has(step);
            }
            if (step && typeof step === "object" && "$repeatableSegment" in step) {
                return reqSet.has(step.$repeatableSegment);
            }
            return false;
        });
    }
    return filtered;
}
/**
 * React hook: memoizes the filtered schema based on rawSchema and requestedFields.
 */
function useSchema(rawSchema, requestedFields) {
    return (0, react_1.useMemo)(() => filterSchemaByRequestedFields(rawSchema, requestedFields), [rawSchema, requestedFields]);
}
//# sourceMappingURL=schema.js.map