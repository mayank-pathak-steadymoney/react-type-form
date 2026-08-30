import React, { ReactNode } from "react";
export interface NativeFormHeaderProps {
    progressPercent: number;
    onClose: () => void;
    logo?: ReactNode;
    title?: string;
}
export default function FormHeader({ progressPercent, onClose, logo, title, }: NativeFormHeaderProps): React.JSX.Element;
//# sourceMappingURL=FormHeader.d.ts.map