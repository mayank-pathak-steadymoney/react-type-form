import React, { ReactNode } from "react";
export interface ServiceCardProps {
    title: string;
    description: string;
    isActive?: boolean;
    icon?: ReactNode;
    onClick?: () => void;
    onLoginRequired?: (moduleKey?: string) => void;
    moduleKey?: string;
    source?: string;
}
export default function ServiceCard({ title, description, isActive, icon, onClick, onLoginRequired, moduleKey, }: ServiceCardProps): React.JSX.Element;
//# sourceMappingURL=ServiceCard.d.ts.map