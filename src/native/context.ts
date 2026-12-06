import { createContext, useContext } from "react";
import type {
  Locale,
  FieldConfig,
  PostalLookupHandler,
  TypeformTranslations,
} from "../core/types";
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

export const TypeformNativeContext = createContext<TypeformNativeContextValue | null>(null);

export function useTypeformNative(): TypeformNativeContextValue {
  const ctx = useContext(TypeformNativeContext);
  if (!ctx) {
    throw new Error("useTypeformNative must be used within a TypeformNativeContext.Provider.");
  }
  return ctx;
}
