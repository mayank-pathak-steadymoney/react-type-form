import type { Locale } from "../core/types";
export interface TypeformWebContextValue {
    translations?: Record<string, any>;
    t?: Record<string, any>;
    lang: Locale;
    termsText?: string | null;
    user?: any;
    authLoading?: boolean;
}
export declare const TypeformWebContext: import("react").Context<TypeformWebContextValue>;
export declare function useTypeformWeb(): {
    t: Record<string, any> | undefined;
    translations?: Record<string, any>;
    lang: Locale;
    termsText?: string | null;
    user?: any;
    authLoading?: boolean;
};
//# sourceMappingURL=context.d.ts.map