import React from "react";
export interface TermsModalProps {
    termsText?: string | null;
    termsError?: string | null;
    onAgree: () => void;
    onCancel: () => void;
}
export default function TermsModal({ termsText, termsError, onAgree, onCancel }: TermsModalProps): React.JSX.Element;
//# sourceMappingURL=TermsModal.d.ts.map