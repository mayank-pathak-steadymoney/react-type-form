import type { Locale, PostalLookupHandler, TypeformTranslations } from "../core/types";
export interface TypeformWebContextValue {
    translations: TypeformTranslations;
    t: TypeformTranslations;
    lang: Locale;
    termsText?: string | null;
    user?: any;
    authLoading?: boolean;
    pdfjs?: any;
    postalLookup?: PostalLookupHandler;
    addressCountry?: string;
}
export declare const TypeformWebContext: import("react").Context<TypeformWebContextValue | null>;
export declare function useTypeformWeb(): TypeformWebContextValue;
//# sourceMappingURL=context.d.ts.map