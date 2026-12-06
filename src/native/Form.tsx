import React, { useMemo } from "react";
import {
  StyleSheet,
  View,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import FormHeader from "./FormHeader";
import FormFooter from "./FormFooter";
import QuestionRenderer from "./QuestionRenderer";
import ReviewScreen from "./ReviewScreen";
import ReceiptScreen from "./ReceiptScreen";
import SubmittingScreen from "./SubmittingScreen";
import TermsModal from "./TermsModal";
import { useFormWizard } from "./hooks/useFormWizard";
import { TypeformNativeContext, FileUploadHandler } from "./context";
import { DEFAULT_TYPEFORM_THEME, TypeformTheme } from "./theme";
import type { FormEngineProps } from "../core/types";
import { getLocalizedText, assertTranslations } from "../core/utils";
import { useSchema } from "../core/schema";

export interface NativeFormProps extends FormEngineProps {
  termsText?: string | null;
  termsError?: string | null;
  initialModuleKey?: string | null;
  theme?: Partial<TypeformTheme>;
  onClose?: () => void;
  logo?: React.ReactNode;
  fileUploadHandler?: FileUploadHandler;
}

export default function Form({
  initialState,
  onStateChange,
  onComplete,
  schema: rawSchema,
  requestedFields,
  calculationsRegistry = {},
  validatorsRegistry = {},
  source,
  lang,
  skipReview = false,
  skipTerms = false,
  translations,
  termsText,
  termsError,
  initialModuleKey,
  theme: customTheme,
  onClose,
  logo,
  fileUploadHandler,
  postalLookup,
  addressCountry,
}: NativeFormProps) {
  assertTranslations(translations);
  const schema = useSchema(rawSchema, requestedFields);

  const wizard = useFormWizard({
    initialState,
    onStateChange,
    onComplete,
    schema,
    calculationsRegistry,
    validatorsRegistry,
    source,
    lang,
    skipReview,
    skipTerms,
    translations,
    initialModuleKey,
  });

  const mergedTheme: TypeformTheme = {
    ...DEFAULT_TYPEFORM_THEME,
    ...customTheme,
  };

  const handleDismiss = () => {
    wizard.setActiveModule(null);
    onClose?.();
  };

  const contextValue = {
    translations,
    lang,
    theme: mergedTheme,
    fileUploadHandler,
    postalLookup,
    addressCountry,
  };

  return (
    <SafeAreaProvider>
      <TypeformNativeContext.Provider value={contextValue}>
        <SafeAreaView
          style={[styles.safeArea, { backgroundColor: mergedTheme.background }]}
          edges={["top", "bottom", "left", "right"]}
        >
          <KeyboardAvoidingView
            style={styles.keyboardView}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            keyboardVerticalOffset={Platform.OS === "ios" ? 10 : 0}
          >
            {wizard.activeModule && wizard.moduleConfig ? (
              <View style={styles.contentContainer}>
                <FormHeader
                  progressPercent={wizard.progressPercent}
                  onClose={handleDismiss}
                  logo={logo}
                  title={getLocalizedText(wizard.moduleConfig?.title || schema.title, lang)}
                />

                <ScrollView
                  style={styles.scrollArea}
                  contentContainerStyle={styles.scrollContent}
                  keyboardShouldPersistTaps="handled"
                >
                  {wizard.formStatus === "editing" &&
                    wizard.currentField &&
                    wizard.currentStepKey && (
                      <QuestionRenderer
                        field={wizard.currentField}
                        fieldKey={wizard.currentStepKey}
                        value={wizard.answers[wizard.currentStepKey]}
                        answers={wizard.answers}
                        resolvedOptions={wizard.currentOptions}
                        error={wizard.errorMsg}
                        resolvedDescription={wizard.currentDescription}
                        label={wizard.currentLabel}
                        onChange={wizard.handleAnswerChange}
                        onAutoAdvance={wizard.handleAutoAdvance}
                        lang={lang}
                      />
                    )}

                  {wizard.formStatus === "reviewing" && (
                    <ReviewScreen
                      moduleConfig={wizard.moduleConfig}
                      activeSteps={wizard.activeSteps}
                      answers={wizard.answers}
                      resolveLabel={wizard.resolveLabel}
                      onEditField={wizard.handleEditField}
                      onSubmit={skipTerms ? wizard.handleSubmit : () => wizard.setShowTermsModal(true)}
                      onClose={handleDismiss}
                      lang={lang}
                      error={wizard.errorMsg}
                    />
                  )}

                  {wizard.formStatus === "submitting" && (
                    <SubmittingScreen
                      title={getLocalizedText(schema.loaderScreen.title, lang)}
                      description={getLocalizedText(schema.loaderScreen.description, lang)}
                    />
                  )}

                  {wizard.formStatus === "submitted" && (
                    <ReceiptScreen
                      config={wizard.moduleConfig.submission.successScreen}
                      answers={wizard.answers}
                      resolveLabel={wizard.resolveLabel}
                      referenceId={wizard.referenceId}
                      onClose={handleDismiss}
                      lang={lang}
                    />
                  )}
                </ScrollView>

                {wizard.formStatus === "editing" && (
                  <FormFooter
                    isEditingFromReview={wizard.isEditingFromReview}
                    currentStepIndex={wizard.currentStepIndex}
                    progressPercent={wizard.progressPercent}
                    currentFieldType={wizard.currentField?.type}
                    activeStepsLength={wizard.activeSteps.length}
                    nonDeferredStepsLength={wizard.nonDeferredSteps.length}
                    skipReview={skipReview}
                    onBack={wizard.handleBack}
                    onCancelEdit={() => {
                      wizard.setErrorMsg(null);
                      wizard.setFormStatus("reviewing");
                      wizard.setIsEditingFromReview(false);
                    }}
                    onUploadLater={wizard.handleUploadLater}
                    onNext={wizard.handleNext}
                    onSaveAndReturn={wizard.handleSaveAndReturn}
                  />
                )}
              </View>
            ) : null}

            {!skipTerms && wizard.showTermsModal && (
              <TermsModal
                visible={wizard.showTermsModal}
                termsText={termsText}
                termsError={termsError}
                onAgree={() => {
                  wizard.setShowTermsModal(false);
                  wizard.handleSubmit();
                }}
                onCancel={() => wizard.setShowTermsModal(false)}
              />
            )}
          </KeyboardAvoidingView>
        </SafeAreaView>
      </TypeformNativeContext.Provider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  contentContainer: {
    flex: 1,
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 20,
  },
});
