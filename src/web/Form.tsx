"use client";

import React, { useRef, useMemo } from "react";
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
import { useSchema } from "../core/schema";

export interface WebFormProps extends FormEngineProps {
  termsText?: string | null;
  termsError?: string | null;
  user?: any;
  authLoading?: boolean;
  initialModuleKey?: string | null;
  onLoginRequired?: (moduleKey?: string) => void;
  logo?: React.ReactNode;
  pdfjs?: any;
  hideCloseButton?: boolean;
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
  dialogOnly = false,
  skipReview = false,
  skipTerms = false,
  contextBanner,
  translations,
  termsText,
  termsError,
  user,
  authLoading = false,
  initialModuleKey,
  onLoginRequired,
  logo,
  pdfjs,
  postalLookup,
  addressCountry,
  hideCloseButton = false,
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
    source,
    lang,
    skipReview,
    skipTerms,
    translations,
    user,
    authLoading,
    initialModuleKey,
  });

  const dialogRef = useRef<HTMLDialogElement>(null);
  useFormDialog(dialogRef, wizard.activeModule, wizard.setActiveModule);

  const { footerStyle, viewportStyle } = useKeyboardOffset(wizard.activeModule);

  const contextValue = {
    translations,
    t: translations,
    lang,
    termsText,
    user,
    authLoading,
    pdfjs,
    postalLookup,
    addressCountry,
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
            onClose={() => wizard.setActiveModule(null)}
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
                  onClose={() => wizard.setActiveModule(null)}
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
                  onClose={() => wizard.setActiveModule(null)}
                  lang={lang}
                />
              )}
            </div>
          </div>

          {wizard.formStatus === "editing" && (
            <FormFooter
              footerStyle={footerStyle}
              isEditingFromReview={wizard.isEditingFromReview}
              currentStepIndex={wizard.currentStepIndex}
              displayedTotal={wizard.displayedTotal}
              isWiggling={wizard.isWiggling}
              progressPercent={wizard.progressPercent}
              currentFieldType={wizard.currentField?.type}
              nonDeferredStepsLength={wizard.nonDeferredSteps.length}
              activeStepsLength={wizard.activeSteps.length}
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
          termsText={termsText}
          termsError={termsError}
          onAgree={() => {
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
              onLoginRequired={onLoginRequired}
              source={source}
            />
          ))}
        </div>

        {dialogMarkup}
      </div>
    </TypeformWebContext.Provider>
  );
}
