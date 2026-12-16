import React, { ReactNode } from "react";
export interface NativeServiceCardProps {
    title: string;
    description: string;
    isActive?: boolean;
    icon?: ReactNode;
    onClick?: () => void;
    onLockedClick?: (moduleKey?: string) => void;
    moduleKey?: string;
}
export default function ServiceCard({ title, description, isActive, icon, onClick, onLockedClick, moduleKey, }: NativeServiceCardProps): React.JSX.Element;
//# sourceMappingURL=ServiceCard.d.ts.map