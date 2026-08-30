import React from "react";
export interface PdfThumbnailProps {
    file: {
        name: string;
        base64?: string;
        url?: string;
    };
}
export default function PdfThumbnail({ file }: PdfThumbnailProps): React.JSX.Element;
//# sourceMappingURL=PdfThumbnail.d.ts.map