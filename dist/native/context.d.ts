import type { Locale, PostalLookupHandler, TypeformTranslations, UploadedFile, FileUploadHandler } from "../core/types";
import { TypeformTheme } from "./theme";
export type { UploadedFile, FileUploadHandler };
export interface TypeformNativeContextValue {
    translations: TypeformTranslations;
    lang: Locale;
    theme: TypeformTheme;
    fileUploadHandler?: FileUploadHandler;
    postalLookup?: PostalLookupHandler;
    addressCountry?: string;
    isModuleLocked?: boolean;
    isModuleAccessLoading?: boolean;
    lockedActionLabel?: string;
    onOpenUrl?: (url: string) => void;
}
export declare const TypeformNativeContext: import("react").Context<TypeformNativeContextValue | null>;
export declare function useTypeformNative(): TypeformNativeContextValue;
//# sourceMappingURL=context.d.ts.map