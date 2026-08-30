import React from "react";
export interface FormFooterProps {
    footerStyle?: React.CSSProperties;
    isEditingFromReview: boolean;
    currentStepIndex: number;
    displayedTotal: number;
    isWiggling: boolean;
    progressPercent: number;
    currentFieldType?: string;
    nonDeferredStepsLength: number;
    activeStepsLength: number;
    onBack: () => void;
    onCancelEdit: () => void;
    onUploadLater: () => void;
    onNext: () => void;
    onSaveAndReturn: () => void;
}
export default function FormFooter({ footerStyle, isEditingFromReview, currentStepIndex, displayedTotal, isWiggling, progressPercent, currentFieldType, nonDeferredStepsLength, activeStepsLength, onBack, onCancelEdit, onUploadLater, onNext, onSaveAndReturn, }: FormFooterProps): React.JSX.Element;
//# sourceMappingURL=FormFooter.d.ts.map