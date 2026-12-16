const test = require("node:test");
const assert = require("node:assert/strict");
const {
  evaluateVisibility,
  buildIterationScopedAnswers,
  getActiveSteps,
  formatStepLabel,
  resolveFieldDisplayLabel,
  resolveReceiptFields,
  filterVisibleAnswers,
} = require("../dist/core/visibility.js");
const { resolveCalculatedValues } = require("../dist/core/calculations.js");
const { enTranslations } = require("../dist/locales/en.js");

function makeRepeatableModule() {
  return {
    title: { en: "Loan" },
    subtitle: { en: "Apply" },
    steps: [
      "applicantType",
      { $repeatableSegment: "coBorrowers" },
      "finalNotes",
    ],
    repeatableSegments: {
      coBorrowers: {
        gateField: "hasCoBorrower",
        loopGateField: "addAnother",
        continueValue: "Yes",
        maxIterations: 3,
        isFirstIterationMandatory: true,
        omitFirstIterationLabel: true,
        subsequentIterationLabelPrefix: { en: "Co-Borrower" },
        optionalForSubsequentIterations: ["panCard"],
        steps: ["employmentType", "businessName", "panCard"],
      },
    },
    fields: {
      applicantType: {
        type: "choice",
        label: { en: "Applicant Type" },
        options: [
          { value: "individual", label: { en: "Individual" } },
          { value: "company", label: { en: "Company" } },
        ],
        validation: { required: true },
      },
      hasCoBorrower: {
        type: "choice",
        label: { en: "Has Co-Borrower" },
        validation: { required: true },
      },
      employmentType: {
        type: "choice",
        label: { en: "Employment Type" },
        options: [
          { value: "Salaried", label: { en: "Salaried" } },
          { value: "Business", label: { en: "Business" } },
        ],
        validation: { required: true },
      },
      businessName: {
        type: "text",
        label: { en: "Business Name" },
        visibleIf: { field: "employmentType", operator: "equals", value: "Business" },
        validation: { required: true },
      },
      panCard: {
        type: "text",
        label: { en: "PAN Card" },
        validation: { required: true },
      },
      addAnother: {
        type: "choice",
        label: { en: "Add Another" },
        validation: { required: true },
      },
      finalNotes: {
        type: "text",
        label: { en: "Final Notes" },
      },
    },
    submission: {
      successScreen: {
        title: { en: "Done" },
        subtitle: { en: "Submitted" },
        receiptFields: [
          { key: "applicantType", label: { en: "Applicant" } },
          { key: "finalNotes", label: { en: "Notes" } },
        ],
      },
    },
  };
}

test("getActiveSteps evaluates iteration-scoped visibleIf and allows optionalForSubsequentIterations to unblock loopGateField", () => {
  const mod = makeRepeatableModule();

  // Iteration 0: businessName hidden when Salaried; panCard required & filled.
  // Iteration 1: employmentType=Business shows businessName__iter_1;
  // panCard__iter_1 is optionalForSubsequentIterations so loopGateField addAnother__iter_1 must appear even if panCard__iter_1 is unset.
  const answers = {
    applicantType: "individual",
    employmentType: "Salaried",
    panCard: "ABCDE1234F",
    addAnother: "Yes",
    employmentType__iter_1: "Business",
    businessName__iter_1: "Acme Corp",
  };

  const steps = getActiveSteps(mod, answers);
  assert.deepEqual(steps, [
    "applicantType",
    "employmentType",
    "panCard",
    "addAnother",
    "employmentType__iter_1",
    "businessName__iter_1",
    "panCard__iter_1",
    "addAnother__iter_1",
    "finalNotes",
  ]);
});

test("buildIterationScopedAnswers overlays iterated keys onto base keys", () => {
  const mod = makeRepeatableModule();
  const answers = {
    employmentType: "Salaried",
    employmentType__iter_1: "Business",
    panCard__iter_1: "XYZ",
  };
  const scoped = buildIterationScopedAnswers(
    answers,
    mod.repeatableSegments.coBorrowers,
    "__iter_1"
  );
  assert.equal(scoped.employmentType, "Business");
  assert.equal(scoped.panCard, "XYZ");
});

test("formatStepLabel and resolveFieldDisplayLabel honor omitFirstIterationLabel and subsequentIterationLabelPrefix", () => {
  const mod = makeRepeatableModule();
  const schema = {
    title: { en: "App" },
    loaderScreen: { title: { en: "L" }, description: { en: "D" } },
    modules: { loan: mod },
  };

  const label0 = formatStepLabel(mod, "employmentType", mod.fields.employmentType, "en");
  assert.equal(label0, "Employment Type");

  const label1 = formatStepLabel(mod, "employmentType__iter_1", mod.fields.employmentType, "en");
  assert.match(label1, /Co-Borrower/);
  assert.match(label1, /Employment Type/);

  const displayVal = resolveFieldDisplayLabel(schema, mod, "applicantType", "company", "en");
  assert.equal(displayVal, "Company");
});

test("filterVisibleAnswers cascades visibility pruning and rebuilds __rs_ segments when loop shrinks", () => {
  const mod = {
    title: { en: "Calc" },
    subtitle: { en: "Test" },
    steps: ["includeBonus", "bonusType", "bonusAmount", { $repeatableSegment: "coBorrowers" }],
    repeatableSegments: {
      coBorrowers: {
        loopGateField: "addAnother",
        continueValue: "Yes",
        maxIterations: 2,
        isFirstIterationMandatory: true,
        steps: ["name"],
      },
    },
    fields: {
      includeBonus: { type: "choice", label: { en: "Include?" } },
      bonusType: {
        type: "choice",
        label: { en: "Bonus Type" },
        visibleIf: { field: "includeBonus", operator: "equals", value: "Yes" },
      },
      bonusAmount: {
        type: "numeric",
        label: { en: "Bonus Amount" },
        visibleIf: { field: "bonusType", operator: "equals", value: "cash" },
      },
      name: { type: "text", label: { en: "Name" } },
      addAnother: { type: "choice", label: { en: "More" } },
    },
    submission: { successScreen: { title: { en: "Ok" }, subtitle: { en: "Ok" } } },
  };

  const visible = filterVisibleAnswers(mod, {
    includeBonus: "No",
    bonusType: "cash",
    bonusAmount: 500,
    name: "Alice",
    addAnother: "No",
    name__iter_1: "Bob",
    __rs_coBorrowers: [{ name: "Alice" }, { name: "Bob" }],
  });

  assert.equal(visible.bonusType, undefined);
  assert.equal(visible.bonusAmount, undefined);
  assert.equal(visible.name, "Alice");
  assert.equal(visible.name__iter_1, undefined);
  assert.deepEqual(visible.__rs_coBorrowers, [{ name: "Alice" }]);
});

test("resolveCalculatedValues ignores hidden conditional inputs", () => {
  const mod = {
    title: { en: "FX" },
    subtitle: { en: "FX" },
    steps: ["hasPromo", "promoCode", "fee"],
    fields: {
      hasPromo: { type: "choice", label: { en: "Promo?" } },
      promoCode: {
        type: "text",
        label: { en: "Code" },
        visibleIf: { field: "hasPromo", operator: "equals", value: "Yes" },
      },
      fee: {
        type: "readonly",
        label: { en: "Fee" },
        calculation: {
          rule: "computeFee",
          inputs: ["promoCode"],
        },
      },
    },
    submission: { successScreen: { title: { en: "Ok" }, subtitle: { en: "Ok" } } },
  };

  const calc = resolveCalculatedValues(
    mod,
    { hasPromo: "No", promoCode: "SAVE50" },
    { computeFee: (inputs) => (inputs.promoCode ? 0 : 100) }
  );
  assert.equal(calc.fee, 100);
});

test("resolveReceiptFields resolves fieldType for static configFields and filters by requestedFields", () => {
  const mod = makeRepeatableModule();
  const fullRows = resolveReceiptFields({
    configFields: mod.submission.successScreen.receiptFields,
    moduleConfig: mod,
  });
  assert.equal(fullRows[0].fieldType, "choice");
  assert.equal(fullRows[1].fieldType, "text");

  const scopedRows = resolveReceiptFields({
    configFields: mod.submission.successScreen.receiptFields,
    requestedFields: ["applicantType"],
    activeSteps: ["applicantType"],
    moduleConfig: mod,
  });
  assert.equal(scopedRows.length, 1);
  assert.equal(scopedRows[0].key, "applicantType");
});

test("evaluateVisibility handles equals/notEquals/in/notIn/contains and compound and/or", () => {
  assert.equal(evaluateVisibility({ field: "role", operator: "in", value: ["admin", "partner"] }, { role: "partner" }), true);
  assert.equal(evaluateVisibility({ field: "role", operator: "notIn", value: ["admin", "partner"] }, { role: "user" }), true);
  assert.equal(evaluateVisibility({ field: "role", operator: "notEquals", value: "guest" }, { role: "admin" }), true);
  assert.equal(evaluateVisibility({ field: "note", operator: "contains", value: "urgent" }, { note: "very urgent case" }), true);
  assert.equal(
    evaluateVisibility(
      {
        and: [
          { field: "a", operator: "equals", value: 1 },
          { field: "b", operator: "equals", value: 2 },
        ],
      },
      { a: 1, b: 1 }
    ),
    false
  );
  assert.ok(enTranslations.next);
});
