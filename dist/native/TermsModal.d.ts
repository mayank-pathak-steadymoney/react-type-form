export interface NativeTermsModalProps {
    visible: boolean;
    termsText?: string | null;
    termsError?: string | null;
    isSubmitting?: boolean;
    onAgree: () => void;
    onCancel: () => void;
}
export default function TermsModal({ visible, termsText, termsError, isSubmitting, onAgree, onCancel, }: NativeTermsModalProps): import("react").JSX.Element | null;
//# sourceMappingURL=TermsModal.d.ts.map