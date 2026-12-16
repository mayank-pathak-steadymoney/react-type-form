import React from "react";
import {
  StyleSheet,
  View,
  Text,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import ServiceCard from "./ServiceCard";
import FormHeader from "./FormHeader";
import FormFooter from "./FormFooter";
import QuestionRenderer from "./QuestionRenderer";
import ReviewScreen from "./ReviewScreen";
import ReceiptScreen from "./ReceiptScreen";
import SubmittingScreen from "./SubmittingScreen";
import TermsModal from "./TermsModal";
import { useFormWizard } from "./hooks/useFormWizard";
import { TypeformNativeContext } from "./context";
import { DEFAULT_TYPEFORM_THEME, TypeformTheme } from "./theme";
import type { FormEngineProps } from "../core/types";
import { getLocalizedText, assertTranslations } from "../core/utils";
import { filterVisibleAnswers } from "../core/visibility";
import { useSchema } from "../core/schema";

export interface NativeFormProps extends FormEngineProps {
  termsText?: string | null;
  termsError?: string | null;
  theme?: Partial<TypeformTheme>;
  logo?: React.ReactNode;
}

export default function Form({
  initialState,
  onStateChange,
  onComplete,
  schema: rawSchema,
  requestedFields,
  calculationsRegistry = {},
  validatorsRegistry = {},
  lang,
  dialogOnly = false,
  skipReview = false,
  skipTerms = false,
  contextBanner,
  translations,
  termsText,
  termsError,
  initialModuleKey,
  theme: customTheme,
  hideCloseButton = false,
  onClose,
  logo,
  fileUploadHandler,
  postalLookup,
  addressCountry,
  isModuleLocked = false,
  isModuleAccessLoading = false,
  onLockedModuleClick,
  lockedActionLabel,
  onOpenUrl,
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
    lang,
    skipReview,
    skipTerms,
    translations,
    initialModuleKey,
    dialogOnly,
    isModuleLocked,
    isModuleAccessLoading,
  });

  const mergedTheme: TypeformTheme = {
    ...DEFAULT_TYPEFORM_THEME,
    ...customTheme,
  };

  const handleDismiss = () => {
    wizard.setActiveModule(null);
    onClose?.();
  };

  const handleFieldSubmitEditing = () => {
    if (wizard.isEditingFromReview) {
      wizard.handleSaveAndReturn();
    } else {
      wizard.handleNext();
    }
  };

  const contextValue = {
    translations,
    lang,
    theme: mergedTheme,
    fileUploadHandler,
    postalLookup,
    addressCountry,
    isModuleLocked,
    isModuleAccessLoading,
    lockedActionLabel,
    onOpenUrl,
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
                {contextBanner ?? null}

                <FormHeader
                  progressPercent={wizard.progressPercent}
                  onClose={handleDismiss}
                  logo={logo}
                  title={getLocalizedText(wizard.moduleConfig?.title || schema.title, lang)}
                  hideCloseButton={hideCloseButton}
                />

                {wizard.formStatus === "editing" && (
                  <ScrollView
                    style={styles.scrollArea}
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                  >
                    {wizard.currentField && wizard.currentStepKey && (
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
                        onSubmitEditing={handleFieldSubmitEditing}
                        lang={lang}
                      />
                    )}
                  </ScrollView>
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
                    isSubmitting={wizard.isSubmitting}
                  />
                )}

                {wizard.formStatus === "submitting" && (
                  <View style={styles.centerContainer}>
                    <SubmittingScreen
                      title={getLocalizedText(schema.loaderScreen.title, lang)}
                      description={getLocalizedText(schema.loaderScreen.description, lang)}
                    />
                  </View>
                )}

                {wizard.formStatus === "submitted" && (
                  <ReceiptScreen
                    config={wizard.moduleConfig.submission.successScreen}
                    moduleConfig={wizard.moduleConfig}
                    activeSteps={wizard.activeSteps}
                    requestedFields={requestedFields}
                    answers={filterVisibleAnswers(wizard.moduleConfig, wizard.answers)}
                    resolveLabel={wizard.resolveLabel}
                    referenceId={wizard.referenceId}
                    onClose={handleDismiss}
                    lang={lang}
                  />
                )}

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
            ) : !dialogOnly ? (
              <ScrollView
                style={styles.scrollArea}
                contentContainerStyle={styles.launcherContent}
              >
                <Text style={[styles.launcherTitle, { color: mergedTheme.primaryLight }]}>
                  {getLocalizedText(schema.title, lang)}
                </Text>
                <View style={styles.launcherList}>
                  {Object.entries(schema.modules).map(([key, mod]) => (
                    <ServiceCard
                      key={key}
                      moduleKey={key}
                      title={getLocalizedText(mod.title, lang)}
                      description={getLocalizedText(mod.subtitle, lang)}
                      isActive={wizard.activeModule === key}
                      onClick={() => wizard.handleModuleOpen(key)}
                      onLockedClick={onLockedModuleClick}
                    />
                  ))}
                </View>
              </ScrollView>
            ) : null}

            {!skipTerms && wizard.showTermsModal && (
              <TermsModal
                visible={wizard.showTermsModal}
                termsText={termsText}
                termsError={termsError}
                isSubmitting={wizard.isSubmitting}
                onAgree={() => {
                  if (wizard.isSubmitting) return;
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
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  launcherContent: {
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  launcherTitle: {
    fontSize: 24,
    fontWeight: "600",
    marginBottom: 16,
  },
  launcherList: {
    gap: 12,
  },
});
