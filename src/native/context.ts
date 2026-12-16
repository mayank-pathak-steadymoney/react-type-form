import { createContext, useContext } from "react";
import type {
  Locale,
  PostalLookupHandler,
  TypeformTranslations,
  UploadedFile,
  FileUploadHandler,
} from "../core/types";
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

export const TypeformNativeContext = createContext<TypeformNativeContextValue | null>(null);

export function useTypeformNative(): TypeformNativeContextValue {
  const ctx = useContext(TypeformNativeContext);
  if (!ctx) {
    throw new Error("useTypeformNative must be used within a TypeformNativeContext.Provider.");
  }
  return ctx;
}
