const test = require("node:test");
const assert = require("node:assert/strict");
const {
  validateField,
  validateModuleStep,
  luhn,
} = require("../dist/core/validation.js");
const { enTranslations } = require("../dist/locales/en.js");

test("validateField date rejects calendar rollover dates like 31/02/2025 and accepts leap day 29/02/2024", () => {
  const cfg = { required: true };

  assert.equal(validateField(cfg, "31/02/2025", {}, "date", "en", enTranslations), enTranslations.validation.invalidDate);
  assert.equal(validateField(cfg, "31/04/2025", {}, "date", "en", enTranslations), enTranslations.validation.invalidDate);
  assert.equal(validateField(cfg, "29/02/2025", {}, "date", "en", enTranslations), enTranslations.validation.invalidDate);
  assert.equal(validateField(cfg, "29/02/2024", {}, "date", "en", enTranslations), null);
});

test("validateField numeric handles optional fields, explicit min: 0, and default > 0", () => {
  const optionalNum = { required: false, min: 300, max: 900 };
  assert.equal(validateField(optionalNum, "", {}, "numeric", "en", enTranslations), null);
  assert.equal(validateField(optionalNum, null, {}, "numeric", "en", enTranslations), null);
  assert.equal(
    validateField(optionalNum, "250", {}, "numeric", "en", enTranslations),
    enTranslations.validation.min.replace("{min}", "300")
  );
  assert.equal(validateField(optionalNum, "750", {}, "numeric", "en", enTranslations), null);

  const zeroAllowed = { required: true, min: 0 };
  assert.equal(validateField(zeroAllowed, "0", {}, "numeric", "en", enTranslations), null);
  assert.notEqual(validateField(zeroAllowed, "-1", {}, "numeric", "en", enTranslations), null);

  const defaultPositive = { required: true };
  assert.notEqual(validateField(defaultPositive, "0", {}, "numeric", "en", enTranslations), null);
  assert.notEqual(validateField(defaultPositive, "12abc", {}, "numeric", "en", enTranslations), null);
  assert.equal(validateField(defaultPositive, "25.5", {}, "numeric", "en", enTranslations), null);
});

test("validateField card allows optional empty and enforces Luhn and length when provided", () => {
  const optionalCard = { required: false };
  assert.equal(validateField(optionalCard, "", {}, "card", "en", enTranslations), null);
  assert.notEqual(validateField(optionalCard, "4111 1111 1111 1112", {}, "card", "en", enTranslations), null);
  assert.equal(luhn("4111111111111112"), false);
  assert.equal(luhn("4242424242424242"), true);
  assert.equal(validateField(optionalCard, "4242 4242 4242 4242", {}, "card", "en", enTranslations), null);
});

test("validateField address rejects prefilled country-only 7th line when required", () => {
  const addressCfg = { required: true };
  assert.notEqual(validateField(addressCfg, "\n\n\n\n\n\nINDIA", {}, "address", "en", enTranslations), null);
  assert.equal(
    validateField(addressCfg, "Flat 4\nMain St\nArea\n\nMumbai - 400001\nMH\nINDIA", {}, "address", "en", enTranslations),
    null
  );
});

test("validateField fails loudly on invalid regex patterns in config", () => {
  const badPatternCfg = { required: true, pattern: "[unclosed", message: { pattern: "Bad pattern" } };
  assert.throws(
    () => validateField(badPatternCfg, "ABC", {}, "text", "en", enTranslations),
    /Invalid validation regex pattern/
  );
});

test("validateModuleStep respects optionalForSubsequentIterations", () => {
  const mod = {
    title: { en: "T" },
    subtitle: { en: "S" },
    steps: [{ $repeatableSegment: "items" }],
    repeatableSegments: {
      items: {
        loopGateField: "more",
        continueValue: "Yes",
        isFirstIterationMandatory: true,
        optionalForSubsequentIterations: ["doc"],
        steps: ["doc"],
      },
    },
    fields: {
      doc: { type: "text", label: { en: "Doc" }, validation: { required: true } },
      more: { type: "choice", label: { en: "More" }, validation: { required: true } },
    },
    submission: { successScreen: { title: { en: "D" }, subtitle: { en: "D" } } },
  };

  assert.notEqual(
    validateModuleStep({
      moduleConfig: mod,
      stepKey: "doc",
      field: mod.fields.doc,
      value: "",
      validatorsRegistry: {},
      lang: "en",
      translations: enTranslations,
    }),
    null
  );
  assert.equal(
    validateModuleStep({
      moduleConfig: mod,
      stepKey: "doc__iter_1",
      field: mod.fields.doc,
      value: "",
      validatorsRegistry: {},
      lang: "en",
      translations: enTranslations,
    }),
    null
  );
});
