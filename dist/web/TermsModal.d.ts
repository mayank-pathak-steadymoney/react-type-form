import React from "react";
export interface TermsModalProps {
    termsText?: string | null;
    termsError?: string | null;
    isSubmitting?: boolean;
    style?: React.CSSProperties;
    onAgree: () => void;
    onCancel: () => void;
}
export default function TermsModal({ termsText, termsError, isSubmitting, style, onAgree, onCancel, }: TermsModalProps): React.JSX.Element;
//# sourceMappingURL=TermsModal.d.ts.map