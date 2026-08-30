import type { Locale } from "../core/types";
import { TypeformTheme } from "./theme";
export interface TypeformNativeContextValue {
    translations?: Record<string, any>;
    lang: Locale;
    theme: TypeformTheme;
}
export declare const TypeformNativeContext: import("react").Context<TypeformNativeContextValue>;
export declare function useTypeformNative(): TypeformNativeContextValue;
//# sourceMappingURL=context.d.ts.map