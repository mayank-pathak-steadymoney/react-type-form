import { createContext, useContext } from "react";
import type { Locale, FieldConfig } from "../core/types";
import { DEFAULT_TYPEFORM_THEME, TypeformTheme } from "./theme";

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

export const TypeformNativeContext = createContext<TypeformNativeContextValue>({
  lang: "en",
  theme: DEFAULT_TYPEFORM_THEME,
});

export function useTypeformNative() {
  return useContext(TypeformNativeContext);
}
