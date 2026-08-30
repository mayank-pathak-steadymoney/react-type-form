"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isRepeatableSegmentRef = isRepeatableSegmentRef;
/** Determines if a StepEntry is a repeatable segment reference. */
function isRepeatableSegmentRef(entry) {
    return typeof entry === "object" && entry !== null && "$repeatableSegment" in entry;
}
//# sourceMappingURL=types.js.map