const test = require("node:test");
const assert = require("node:assert/strict");
const Module = require("node:module");

// Provide minimal peerDependency stub for React in pure-Node unit tests
const originalLoad = Module._load;
Module._load = function (request, parent, isMain) {
  if (request === "react") {
    return { useMemo: (fn) => fn() };
  }
  return originalLoad.apply(this, arguments);
};

const { FormStateMachine } = require("../dist/core/stateMachine.js");
const { filterSchemaByRequestedFields } = require("../dist/core/schema.js");
const { enTranslations } = require("../dist/locales/en.js");

function makeSchema() {
  return {
    title: { en: "Test App" },
    loaderScreen: { title: { en: "Loading" }, description: { en: "Wait" } },
    modules: {
      apply: {
        title: { en: "Apply" },
        subtitle: { en: "Apply now" },
        steps: ["pan", "amount", "secretStep"],
        fields: {
          pan: {
            type: "text",
            label: { en: "PAN" },
            autoCapitalize: "characters",
            validation: { required: true },
          },
          amount: {
            type: "numeric",
            label: { en: "Amount" },
            validation: { required: true, min: 10 },
          },
          secretStep: {
            type: "text",
            label: { en: "Secret" },
            validation: { required: true },
          },
        },
        submission: {
          successScreen: {
            title: { en: "Done" },
            subtitle: { en: "OK" },
          },
        },
      },
    },
  };
}

test("filterSchemaByRequestedFields restricts steps cleanly", () => {
  const filtered = filterSchemaByRequestedFields(makeSchema(), ["pan", "amount"]);
  assert.deepEqual(filtered.modules.apply.steps, ["pan", "amount"]);
});

test("FormStateMachine enforces requestedFields, normalizes input, guards concurrent submit, and recovers on failure", async () => {
  let submitCalls = 0;
  let shouldFail = true;
  let releaseSubmit;

  const machine = new FormStateMachine({
    schema: makeSchema(),
    requestedFields: ["pan", "amount"],
    lang: "en",
    skipTerms: true,
    translations: enTranslations,
    initialState: {
      activeModule: "apply",
      currentStepIndex: 0,
      answers: { pan: "abcde1234f" },
    },
    onComplete: () => {
      submitCalls += 1;
      return new Promise((resolve, reject) => {
        releaseSubmit = () => {
          if (shouldFail) {
            reject(new Error("Network down"));
          } else {
            resolve({ referenceId: "REF-1" });
          }
        };
      });
    },
  });

  // Initial answer should be uppercased
  assert.equal(machine.answers.pan, "ABCDE1234F");

  // Step 0 -> Step 1
  machine.handleNext();
  assert.equal(machine.currentStepIndex, 1);

  // Invalid numeric blocked
  machine.setAnswer("5");
  machine.handleNext();
  assert.equal(machine.currentStepIndex, 1);
  assert.ok(machine.errorMsg);

  // Valid numeric -> reviewing (secretStep excluded by requestedFields)
  machine.setAnswer("25");
  machine.handleNext();
  assert.equal(machine.formStatus, "reviewing");

  // Trigger submit and test duplicate submit guard
  const firstSubmit = machine.submit();
  const secondSubmit = machine.submit();
  assert.equal(submitCalls, 1);

  releaseSubmit();
  await firstSubmit;
  await secondSubmit;

  // Should revert to reviewing with error message intact
  assert.equal(machine.formStatus, "reviewing");
  assert.equal(machine.errorMsg, "Network down");
  assert.equal(machine.answers.pan, "ABCDE1234F");

  // Retry succeeds
  shouldFail = false;
  const retrySubmit = machine.submit();
  releaseSubmit();
  await retrySubmit;
  assert.equal(machine.formStatus, "submitted");
  assert.equal(machine.referenceId, "REF-1");

  // openModule resets editing/submitting state cleanly
  machine.openModule("apply");
  assert.equal(machine.formStatus, "editing");
  assert.equal(machine.isEditingFromReview, false);
  assert.equal(machine.showTermsModal, false);
  assert.equal(machine.isSubmitting, false);
});
