import type { Locale, FieldConfig } from "../core/types";
import { TypeformTheme } from "./theme";
export interface UploadedFile {
    name: string;
    size: number;
    type: string;
    base64?: string;
    uri?: string;
    url?: string;
}
export type FileUploadHandler = (field: FieldConfig) => Promise<UploadedFile[]>;
export interface TypeformNativeContextValue {
    translations?: Record<string, any>;
    lang: Locale;
    theme: TypeformTheme;
    fileUploadHandler?: FileUploadHandler;
}
export declare const TypeformNativeContext: import("react").Context<TypeformNativeContextValue>;
export declare function useTypeformNative(): TypeformNativeContextValue;
//# sourceMappingURL=context.d.ts.map