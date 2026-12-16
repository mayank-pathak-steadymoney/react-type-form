import React, { ReactNode } from "react";
export interface NativeFormHeaderProps {
    progressPercent: number;
    onClose: () => void;
    logo?: ReactNode;
    title?: string;
    hideCloseButton?: boolean;
}
export default function FormHeader({ progressPercent, onClose, logo, title, hideCloseButton, }: NativeFormHeaderProps): React.JSX.Element;
//# sourceMappingURL=FormHeader.d.ts.map