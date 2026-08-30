import React, { ReactNode } from "react";
export interface FormHeaderProps {
    progressPercent: number;
    onClose: () => void;
    logo?: ReactNode;
    title?: string;
}
export default function FormHeader({ progressPercent, onClose, logo, title }: FormHeaderProps): React.JSX.Element;
//# sourceMappingURL=FormHeader.d.ts.map