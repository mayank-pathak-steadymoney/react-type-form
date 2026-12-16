"use client";

import React, { useRef, useCallback } from "react";
import ServiceCard from "./ServiceCard";
import QuestionRenderer from "./QuestionRenderer";
import ReceiptScreen from "./ReceiptScreen";
import ReviewScreen from "./ReviewScreen";
import FormDialogAnimations from "./FormDialogAnimations";
import FormHeader from "./FormHeader";
import FormFooter from "./FormFooter";
import SubmittingScreen from "./SubmittingScreen";
import TermsModal from "./TermsModal";
import { useFormWizard } from "./hooks/useFormWizard";
import { useFormDialog } from "./hooks/useFormDialog";
import { useKeyboardOffset } from "./hooks/useKeyboardOffset";
import { TypeformWebContext } from "./context";
import type { FormEngineProps } from "../core/types";
import { getLocalizedText, assertTranslations } from "../core/utils";
import { filterVisibleAnswers } from "../core/visibility";
import { useSchema } from "../core/schema";

export interface WebFormProps extends FormEngineProps {
  termsText?: string | null;
  termsError?: string | null;
  logo?: React.ReactNode;
  pdfjs?: any;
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
  logo,
  pdfjs,
  postalLookup,
  addressCountry,
  hideCloseButton = false,
  onClose,
  fileUploadHandler,
  isModuleLocked = false,
  isModuleAccessLoading = false,
  onLockedModuleClick,
  lockedActionLabel,
}: WebFormProps) {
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

  const handleDismiss = useCallback(() => {
    wizard.setActiveModule(null);
    onClose?.();
  }, [wizard.setActiveModule, onClose]);

  const handleEscapeCancel = useCallback(() => {
    if (!skipTerms && wizard.showTermsModal) {
      wizard.setShowTermsModal(false);
      return true;
    }
    return false;
  }, [skipTerms, wizard.showTermsModal, wizard.setShowTermsModal]);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const isDialogOpen = Boolean(wizard.activeModule && wizard.moduleConfig);
  useFormDialog(dialogRef, isDialogOpen, handleDismiss, handleEscapeCancel);

  const { viewportStyle } = useKeyboardOffset(wizard.activeModule);

  const contextValue = {
    translations,
    t: translations,
    lang,
    termsText,
    isModuleLocked,
    isModuleAccessLoading,
    lockedActionLabel,
    pdfjs,
    postalLookup,
    addressCountry,
    fileUploadHandler,
  };

  const dialogMarkup = (
    <dialog
      ref={dialogRef}
      className="fixed inset-0 w-full h-full max-w-full max-h-full m-0 p-0 border-none outline-none bg-background text-theme-primary overflow-hidden z-50 shadow-2xl backdrop-blur-xl"
    >
      <FormDialogAnimations />

      {wizard.activeModule && wizard.moduleConfig && (
        <div
          style={viewportStyle}
          className="relative w-full h-full flex flex-col justify-between font-serif bg-transparent"
        >
          {contextBanner}

          <FormHeader
            progressPercent={wizard.progressPercent}
            onClose={handleDismiss}
            logo={logo}
            title={getLocalizedText(wizard.moduleConfig?.title || schema.title, lang)}
            hideCloseButton={hideCloseButton}
          />

          <div className="flex-1 min-h-0 overflow-y-auto flex items-start md:items-center justify-center px-4 py-6 md:py-8 md:p-12">
            <div className="w-full max-w-[720px] mx-auto pt-2 md:pt-0">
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
                    onKeyDown={wizard.handleKeyDown}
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
                  isSubmitting={wizard.isSubmitting}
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
            </div>
          </div>

          {wizard.formStatus === "editing" && (
            <FormFooter
              isEditingFromReview={wizard.isEditingFromReview}
              currentStepIndex={wizard.currentStepIndex}
              displayedTotal={wizard.displayedTotal}
              isWiggling={wizard.isWiggling}
              progressPercent={wizard.progressPercent}
              currentFieldType={wizard.currentField?.type}
              nonDeferredStepsLength={wizard.nonDeferredSteps.length}
              activeStepsLength={wizard.activeSteps.length}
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
        </div>
      )}

      {!skipTerms && wizard.showTermsModal && (
        <TermsModal
          style={viewportStyle}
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
    </dialog>
  );

  if (dialogOnly) {
    return (
      <TypeformWebContext.Provider value={contextValue}>
        {dialogMarkup}
      </TypeformWebContext.Provider>
    );
  }

  return (
    <TypeformWebContext.Provider value={contextValue}>
      <div className="mt-16 sm:mt-24">
        <h2 className="font-serif text-2xl sm:text-3xl text-primary-light font-medium tracking-wide">
          {getLocalizedText(schema.title, lang)}
        </h2>

        <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-3 sm:gap-5">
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
        </div>

        {dialogMarkup}
      </div>
    </TypeformWebContext.Provider>
  );
}
