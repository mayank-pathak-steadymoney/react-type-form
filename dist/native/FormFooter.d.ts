import React from "react";
export interface NativeFormFooterProps {
    isEditingFromReview: boolean;
    currentStepIndex: number;
    progressPercent: number;
    currentFieldType?: string;
    activeStepsLength: number;
    skipReview?: boolean;
    nonDeferredStepsLength?: number;
    onBack: () => void;
    onCancelEdit: () => void;
    onUploadLater?: () => void;
    onNext: () => void;
    onSaveAndReturn: () => void;
}
export default function FormFooter({ isEditingFromReview, currentStepIndex, progressPercent, currentFieldType, activeStepsLength, nonDeferredStepsLength, skipReview, onBack, onCancelEdit, onUploadLater, onNext, onSaveAndReturn, }: NativeFormFooterProps): React.JSX.Element;
//# sourceMappingURL=FormFooter.d.ts.map