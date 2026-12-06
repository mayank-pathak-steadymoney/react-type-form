import type { Locale, FieldConfig, PostalLookupHandler, TypeformTranslations } from "../core/types";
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
    translations: TypeformTranslations;
    lang: Locale;
    theme: TypeformTheme;
    fileUploadHandler?: FileUploadHandler;
    postalLookup?: PostalLookupHandler;
    addressCountry?: string;
}
export declare const TypeformNativeContext: import("react").Context<TypeformNativeContextValue | null>;
export declare function useTypeformNative(): TypeformNativeContextValue;
//# sourceMappingURL=context.d.ts.map