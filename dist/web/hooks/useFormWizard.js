"use strict";
"use client";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useFormWizard = useFormWizard;
const react_1 = require("react");
const useFormWizardCore_1 = require("../../core/useFormWizardCore");
function useFormWizard(args) {
    const core = (0, useFormWizardCore_1.useFormWizardCore)(args);
    const [displayedTotal, setDisplayedTotal] = (0, react_1.useState)(0);
    const [isWiggling, setIsWiggling] = (0, react_1.useState)(false);
    const prevTotalRef = (0, react_1.useRef)(0);
    // Step Wiggle Counter
    (0, react_1.useEffect)(() => {
        const total = core.activeSteps.length;
        if (total === 0) {
            prevTotalRef.current = 0;
            setDisplayedTotal(0);
            return;
        }
        if (prevTotalRef.current === 0) {
            prevTotalRef.current = total;
            setDisplayedTotal(total);
            return;
        }
        if (total !== prevTotalRef.current) {
            prevTotalRef.current = total;
            setIsWiggling(true);
            const updateTimeout = setTimeout(() => {
                setDisplayedTotal(total);
            }, 150);
            const resetTimeout = setTimeout(() => {
                setIsWiggling(false);
            }, 500);
            return () => {
                clearTimeout(updateTimeout);
                clearTimeout(resetTimeout);
            };
        }
    }, [core.activeSteps.length]);
    const { currentField, isEditingFromReview, handleNext, handleSaveAndReturn, } = core;
    const handleKeyDown = (0, react_1.useCallback)((e) => {
        if (e.key === "Enter") {
            if (currentField?.type === "dropdown")
                return;
            e.preventDefault();
            if (isEditingFromReview) {
                handleSaveAndReturn();
            }
            else {
                handleNext();
            }
        }
    }, [currentField, handleNext, handleSaveAndReturn, isEditingFromReview]);
    return {
        ...core,
        displayedTotal,
        isWiggling,
        handleKeyDown,
    };
}
//# sourceMappingURL=useFormWizard.js.map