# react-type-form

Schema-driven multi-step wizard engine for **React Web** and **React Native**, powered by a shared TypeScript core and state machine.

## Installation

```bash
npm install react-type-form
# or
yarn add react-type-form
```

Peer dependencies:
- **Web**: `react`, `react-dom`
- **React Native**: `react`, `react-native`, `react-native-safe-area-context`

## Entry Points

- `react-type-form` / `react-type-form/core`: Schema types, visibility/validation/calculation engines, formatting helpers, `FormStateMachine`, `useFormWizardCore`, and `enTranslations`.
- `react-type-form/web`: Web `<Form>` component (`WebFormProps`), `ServiceCard`, wizard UI subcomponents, and hooks.
- `react-type-form/native`: React Native `<Form>` component (`NativeFormProps`), `ServiceCard`, theme tokens (`DEFAULT_TYPEFORM_THEME`), and wizard UI subcomponents.

## Quick Start

### Web (`react-type-form/web`)

```tsx
import { enTranslations, type SchemaConfig } from "react-type-form";
import { Form } from "react-type-form/web";

export function MyWizard({ schema }: { schema: SchemaConfig }) {
  return (
    <Form
      schema={schema}
      lang="en"
      translations={enTranslations}
      skipTerms
      onComplete={async (moduleKey, answers) => {
        const res = await fetch(`/api/submit/${moduleKey}`, {
          method: "POST",
          body: JSON.stringify(answers),
        });
        const data = await res.json();
        return { success: true, referenceId: data.referenceId };
      }}
    />
  );
}
```

> **Tailwind CSS**: Ensure Tailwind scans `node_modules/react-type-form` (for example `@source "../node_modules/react-type-form";` in Tailwind CSS v4) and defines theme tokens such as `--primary`, `--primary-light`, `--primary-rgb`, `--text-primary-rgb`, `bg-background`, and `text-theme-primary`.

### React Native (`react-type-form/native`)

```tsx
import { enTranslations, type SchemaConfig } from "react-type-form";
import { Form } from "react-type-form/native";

export function MyNativeWizard({ schema }: { schema: SchemaConfig }) {
  return (
    <Form
      schema={schema}
      lang="en"
      translations={enTranslations}
      dialogOnly
      skipTerms
      onComplete={async (moduleKey, answers) => {
        return { success: true, referenceId: "REF-123" };
      }}
    />
  );
}
```

## Form Props (`FormEngineProps` / Web & Native)

| Prop | Type | Description |
| :--- | :--- | :--- |
| `schema` | `SchemaConfig` | Declarative schema containing `title`, `loaderScreen`, `modules`, and optional `sharedOptions`. |
| `lang` | `Locale` (`string`) | Active locale key used to resolve `LocaleLabel` values and Intl formatting. |
| `translations` | `TypeformTranslations` | Required UI & validation strings (import `enTranslations` for English or provide localized keys). |
| `initialState` | `SerializableFormState` | Hydrate `activeModule`, `currentStepIndex`, and `answers` (pairs with `onStateChange`). |
| `initialModuleKey` | `string \| null` | Automatically opens the specified module once access loading finishes and it is unlocked. |
| `requestedFields` | `string[]` | Restricts the active module flow and receipt summary to a subset of fields. |
| `onStateChange` | `(state: SerializableFormState) => void` | Emitted whenever `activeModule`, `currentStepIndex`, or `answers` changes. |
| `onComplete` | `(moduleKey, answers) => Promise<FormCompleteResult> \| FormCompleteResult` | Submission handler returning `void`, `{ success, referenceId, message }`, or throwing on failure. |
| `onClose` | `() => void` | Callback invoked when the active module is dismissed. |
| `dialogOnly` | `boolean` | When `true`, skips rendering the `ServiceCard` module launcher and auto-opens single-module schemas. |
| `hideCloseButton` | `boolean` | Hides the close button in `FormHeader`. |
| `skipReview` | `boolean` | Skips `ReviewScreen` and submits directly after the final step. |
| `skipTerms` | `boolean` | Skips `TermsModal` prior to calling `onComplete`. |
| `termsText` / `termsError` | `string \| null` | Agreement text (or error fallback) shown inside `TermsModal` when `skipTerms` is `false`. |
| `contextBanner` | `ReactNode` | Optional banner rendered at the top of the open form view. |
| `logo` | `ReactNode` | Custom logo element rendered in `FormHeader`. |
| `isModuleLocked` | `boolean` | Locks `ServiceCard` tiles and prevents `initialModuleKey` auto-opening. |
| `isModuleAccessLoading` | `boolean` | Renders loading shimmer on `ServiceCard` tiles while access state resolves. |
| `onLockedModuleClick` | `(moduleKey?: string) => void` | Called when a locked `ServiceCard` is activated. |
| `lockedActionLabel` | `string` | Overrides the default `translations.loginToProceed` label on locked `ServiceCard` tiles. |
| `calculationsRegistry` | `Record<string, CalculationFunction>` | Custom runtime functions referenced by `field.calculation.rule`. |
| `validatorsRegistry` | `Record<string, (value: any) => boolean>` | Custom synchronous field validators referenced by `field.validation.customValidator`. |
| `postalLookup` | `(code: string) => Promise<PostalLookupResult \| null>` | Async postal code lookup hook for `address` fields (`{ city, state, suggestions }`). |
| `addressCountry` | `string` | Fixed country string written to line 7 of `address` answers and locked in UI. |
| `fileUploadHandler` | `FileUploadHandler` | Custom file picker/uploader returning `Promise<UploadedFile[]>` for `upload` fields (used on Native and optionally on Web). |
| `pdfjs` | `any` | Web-only `pdfjs-dist` instance with `GlobalWorkerOptions.workerSrc` configured for PDF thumbnails. |
| `onOpenUrl` | `(url: string) => void` | Native-only URL opener for field `helpUrl` buttons (defaults to `Linking.openURL`). |
| `theme` | `Partial<TypeformTheme>` | Native-only theme override merged onto `DEFAULT_TYPEFORM_THEME`. |

## Schema Features

- **Repeatable Segments (`RepeatableSegmentConfig`)**: Supports `gateField`, `loopGateField`, `continueValue`, `maxIterations`, `isFirstIterationMandatory`, `omitFirstIterationLabel`, `subsequentIterationLabelPrefix`, and `optionalForSubsequentIterations`.
- **Display Formatting (`DisplayConfig`)**:
  - `format: "currency"` with `currencyCode` and optional `numberLocale`.
  - `format: "rate"` with `baseCurrencyCode` or `baseCurrencyField`, and `quoteCurrencyCode`.
  - `format: "number"` with optional `prefix` or `prefixField` (e.g., currency code from another answer) and `numberLocale`.
  - `format: "text"` with optional option-label lookup.
- **Field Options**:
  - `date` fields accept `defaultYear?: number` for calendar picker initialization.
  - `upload` fields accept `validation.accept?: string[]`, `maxFiles`, and `maxFileSize`.

## Build & Test

```bash
yarn build
node --test tests/*.test.cjs
```

## License

MIT
