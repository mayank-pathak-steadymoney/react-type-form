import type { FileUploadHandler, Locale, PostalLookupHandler, TypeformTranslations } from "../core/types";
export interface TypeformWebContextValue {
    translations: TypeformTranslations;
    t: TypeformTranslations;
    lang: Locale;
    termsText?: string | null;
    isModuleLocked?: boolean;
    isModuleAccessLoading?: boolean;
    lockedActionLabel?: string;
    pdfjs?: any;
    postalLookup?: PostalLookupHandler;
    addressCountry?: string;
    fileUploadHandler?: FileUploadHandler;
}
export declare const TypeformWebContext: import("react").Context<TypeformWebContextValue | null>;
export declare function useTypeformWeb(): TypeformWebContextValue;
//# sourceMappingURL=context.d.ts.map