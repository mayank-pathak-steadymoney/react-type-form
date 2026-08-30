import { createContext, useContext } from "react";
import type { Locale } from "../core/types";
import { DEFAULT_TYPEFORM_THEME, TypeformTheme } from "./theme";

export interface TypeformNativeContextValue {
  translations?: Record<string, any>;
  lang: Locale;
  theme: TypeformTheme;
}

export const TypeformNativeContext = createContext<TypeformNativeContextValue>({
  lang: "en",
  theme: DEFAULT_TYPEFORM_THEME,
});

export function useTypeformNative() {
  return useContext(TypeformNativeContext);
}
