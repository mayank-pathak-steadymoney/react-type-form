# react-type-form

A schema-driven, multi-step, localized form wizard engine for React (Web) and React Native.

## Features

- **Schema-Driven**: Define modules, steps, fields, validation, visibility, dynamic calculations, and submission flows entirely in JSON.
- **Cross-Platform**: Headless core state machine with dedicated adapters for React DOM (`react-type-form/web`) and React Native (`react-type-form/native`).
- **Conditional Branching & Visibility**: Declarative `visibleIf` rules (`equals`, `notEquals`, `in`, `notIn`, `contains`, `and`, `or`) with automatic stale answer cleanup.
- **Dynamic Multi-Pass Calculations**: Compute derived values with dependency resolution.
- **Repeatable Segments**: Support iterative step groups (e.g. co-applicants, multiple assets/loans) with customizable gates.
- **Comprehensive Input Types**: Text, Numeric, Date, Card (with Luhn check), Address (pincode lookup), Dropdown, Choice, Tab, Upload, Readonly.
- **Multi-Lingual Localization**: First-class support for multi-locale labels, placeholders, hints, and error messages.

## Installation

```bash
# npm
npm install react-type-form

# yarn
yarn add react-type-form
```

## Usage

### Web

```tsx
import { Form } from 'react-type-form/web';
import type { SchemaConfig } from 'react-type-form';
import schemaJson from './my-schema.json';

export default function MyForm() {
  return (
    <Form
      schema={schemaJson as SchemaConfig}
      calculationsRegistry={{}}
      validatorsRegistry={{}}
      translations={myTranslations}
      lang="en"
      onComplete={(answers) => {
        console.log('Submitted answers:', answers);
      }}
    />
  );
}
```

### React Native

```tsx
import { Form } from 'react-type-form/native';
import type { SchemaConfig } from 'react-type-form';
import schemaJson from './my-schema.json';

export default function MyNativeForm() {
  return (
    <Form
      schema={schemaJson as SchemaConfig}
      calculationsRegistry={{}}
      validatorsRegistry={{}}
      translations={myTranslations}
      lang="en"
      onComplete={(answers) => {
        console.log('Submitted answers:', answers);
      }}
    />
  );
}
```

## License

MIT
