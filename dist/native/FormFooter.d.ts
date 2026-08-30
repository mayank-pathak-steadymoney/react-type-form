import React from "react";
export interface NativeFormFooterProps {
    isEditingFromReview: boolean;
    currentStepIndex: number;
    progressPercent: number;
    currentFieldType?: string;
    activeStepsLength: number;
    onBack: () => void;
    onCancelEdit: () => void;
    onNext: () => void;
    onSaveAndReturn: () => void;
}
export default function FormFooter({ isEditingFromReview, currentStepIndex, progressPercent, activeStepsLength, onBack, onCancelEdit, onNext, onSaveAndReturn, }: NativeFormFooterProps): React.JSX.Element;
//# sourceMappingURL=FormFooter.d.ts.map