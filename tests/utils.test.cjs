const test = require("node:test");
const assert = require("node:assert/strict");
const {
  normalizeFieldValue,
  normalizeAnswersForModule,
  detectCardNetwork,
  sanitizeHelpUrl,
  extractErrorMessage,
  formatDisplayValue,
} = require("../dist/core/utils.js");
const { enTranslations } = require("../dist/locales/en.js");

test("normalizeAnswersForModule uppercases autoCapitalize characters fields across flat and iterated keys", () => {
  const schema = {
    title: { en: "S" },
    loaderScreen: { title: { en: "L" }, description: { en: "D" } },
    modules: {
      kyc: {
        title: { en: "KYC" },
        subtitle: { en: "KYC" },
        steps: ["pan"],
        fields: {
          pan: { type: "text", label: { en: "PAN" }, autoCapitalize: "characters" },
          name: { type: "text", label: { en: "Name" } },
        },
        submission: { successScreen: { title: { en: "D" }, subtitle: { en: "D" } } },
      },
    },
  };

  assert.equal(normalizeFieldValue(schema.modules.kyc.fields.pan, "abcde1234f"), "ABCDE1234F");
  const normalized = normalizeAnswersForModule(schema, "kyc", {
    pan: "abcde1234f",
    pan__iter_1: "zyxwv9876k",
    name: "Alice",
  });
  assert.equal(normalized.pan, "ABCDE1234F");
  assert.equal(normalized.pan__iter_1, "ZYXWV9876K");
  assert.equal(normalized.name, "Alice");
});

test("detectCardNetwork distinguishes RuPay vs Discover BIN overlaps and standard networks", () => {
  assert.equal(detectCardNetwork("6521 0000 0000 0000")?.name, "RuPay");
  assert.equal(detectCardNetwork("6070 0000 0000 0000")?.name, "RuPay");
  assert.equal(detectCardNetwork("6011 0000 0000 0000")?.name, "Discover");
  assert.equal(detectCardNetwork("6500 0000 0000 0000")?.name, "Discover");
  assert.equal(detectCardNetwork("4111 1111 1111 1111")?.name, "Visa");
  assert.equal(detectCardNetwork("5500 0000 0000 0004")?.name, "Mastercard");
  assert.equal(detectCardNetwork("3782 8224 6310 005")?.name, "Amex");
});

test("sanitizeHelpUrl allows only http and https protocols", () => {
  assert.equal(sanitizeHelpUrl("https://example.com/help?a=1"), "https://example.com/help?a=1");
  assert.equal(sanitizeHelpUrl("http://example.com/faq"), "http://example.com/faq");
  assert.equal(sanitizeHelpUrl("javascript:alert(1)"), null);
  assert.equal(sanitizeHelpUrl("data:text/html,<script>alert(1)</script>"), null);
  assert.equal(sanitizeHelpUrl("not a url"), null);
});

test("extractErrorMessage never throws and handles Error instances, strings, objects, and throwing getters", () => {
  assert.equal(extractErrorMessage(new Error("boom"), "fallback"), "boom");
  assert.equal(extractErrorMessage("raw error", "fallback"), "raw error");
  assert.equal(extractErrorMessage({ message: "object msg" }, "fallback"), "object msg");
  assert.equal(extractErrorMessage(null, "fallback"), "fallback");

  const hostile = {};
  Object.defineProperty(hostile, "message", {
    get() {
      throw new Error("getter exploded");
    },
  });
  assert.equal(extractErrorMessage(hostile, enTranslations.submissionFailed), enTranslations.submissionFailed);
});

test("formatDisplayValue formats rate using baseCurrencyField/baseCurrencyCode without answers.currency coupling", () => {
  const rate = formatDisplayValue(
    86.125,
    { format: "rate", baseCurrencyField: "sourceCurr", quoteCurrencyCode: "INR" },
    "en",
    { sourceCurr: "USD" }
  );
  assert.equal(rate, "1 USD = 86.1250 INR");

  // Missing base currency falls back cleanly without throwing in render
  const noBaseRate = formatDisplayValue(
    86.125,
    { format: "rate", baseCurrencyField: "sourceCurr", quoteCurrencyCode: "INR" },
    "en",
    {}
  );
  assert.equal(noBaseRate, "—");

  const numWithPrefix = formatDisplayValue(
    1500,
    { format: "number", prefixField: "unit" },
    "en",
    { unit: "EUR" }
  );
  assert.equal(numWithPrefix, "EUR 1,500");
});
