"use strict";
"use client";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = Form;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = require("react");
const ServiceCard_1 = __importDefault(require("./ServiceCard"));
const QuestionRenderer_1 = __importDefault(require("./QuestionRenderer"));
const ReceiptScreen_1 = __importDefault(require("./ReceiptScreen"));
const ReviewScreen_1 = __importDefault(require("./ReviewScreen"));
const FormDialogAnimations_1 = __importDefault(require("./FormDialogAnimations"));
const FormHeader_1 = __importDefault(require("./FormHeader"));
const FormFooter_1 = __importDefault(require("./FormFooter"));
const SubmittingScreen_1 = __importDefault(require("./SubmittingScreen"));
const TermsModal_1 = __importDefault(require("./TermsModal"));
const useFormWizard_1 = require("./hooks/useFormWizard");
const useFormDialog_1 = require("./hooks/useFormDialog");
const useKeyboardOffset_1 = require("./hooks/useKeyboardOffset");
const context_1 = require("./context");
const utils_1 = require("../core/utils");
const visibility_1 = require("../core/visibility");
const schema_1 = require("../core/schema");
function Form({ initialState, onStateChange, onComplete, schema: rawSchema, requestedFields, calculationsRegistry = {}, validatorsRegistry = {}, lang, dialogOnly = false, skipReview = false, skipTerms = false, contextBanner, translations, termsText, termsError, initialModuleKey, logo, pdfjs, postalLookup, addressCountry, hideCloseButton = false, onClose, fileUploadHandler, isModuleLocked = false, isModuleAccessLoading = false, onLockedModuleClick, lockedActionLabel, }) {
    (0, utils_1.assertTranslations)(translations);
    const schema = (0, schema_1.useSchema)(rawSchema, requestedFields);
    const wizard = (0, useFormWizard_1.useFormWizard)({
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
    const handleDismiss = (0, react_1.useCallback)(() => {
        wizard.setActiveModule(null);
        onClose?.();
    }, [wizard.setActiveModule, onClose]);
    const handleEscapeCancel = (0, react_1.useCallback)(() => {
        if (!skipTerms && wizard.showTermsModal) {
            wizard.setShowTermsModal(false);
            return true;
        }
        return false;
    }, [skipTerms, wizard.showTermsModal, wizard.setShowTermsModal]);
    const dialogRef = (0, react_1.useRef)(null);
    const isDialogOpen = Boolean(wizard.activeModule && wizard.moduleConfig);
    (0, useFormDialog_1.useFormDialog)(dialogRef, isDialogOpen, handleDismiss, handleEscapeCancel);
    const { viewportStyle } = (0, useKeyboardOffset_1.useKeyboardOffset)(wizard.activeModule);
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
    const dialogMarkup = ((0, jsx_runtime_1.jsxs)("dialog", { ref: dialogRef, className: "fixed inset-0 w-full h-full max-w-full max-h-full m-0 p-0 border-none outline-none bg-background text-theme-primary overflow-hidden z-50 shadow-2xl backdrop-blur-xl", children: [(0, jsx_runtime_1.jsx)(FormDialogAnimations_1.default, {}), wizard.activeModule && wizard.moduleConfig && ((0, jsx_runtime_1.jsxs)("div", { style: viewportStyle, className: "relative w-full h-full flex flex-col justify-between font-serif bg-transparent", children: [contextBanner, (0, jsx_runtime_1.jsx)(FormHeader_1.default, { progressPercent: wizard.progressPercent, onClose: handleDismiss, logo: logo, title: (0, utils_1.getLocalizedText)(wizard.moduleConfig?.title || schema.title, lang), hideCloseButton: hideCloseButton }), (0, jsx_runtime_1.jsx)("div", { className: "flex-1 min-h-0 overflow-y-auto flex items-start md:items-center justify-center px-4 py-6 md:py-8 md:p-12", children: (0, jsx_runtime_1.jsxs)("div", { className: "w-full max-w-[720px] mx-auto pt-2 md:pt-0", children: [wizard.formStatus === "editing" &&
                                    wizard.currentField &&
                                    wizard.currentStepKey && ((0, jsx_runtime_1.jsx)(QuestionRenderer_1.default, { field: wizard.currentField, fieldKey: wizard.currentStepKey, value: wizard.answers[wizard.currentStepKey], answers: wizard.answers, resolvedOptions: wizard.currentOptions, error: wizard.errorMsg, resolvedDescription: wizard.currentDescription, label: wizard.currentLabel, onChange: wizard.handleAnswerChange, onAutoAdvance: wizard.handleAutoAdvance, onKeyDown: wizard.handleKeyDown, lang: lang })), wizard.formStatus === "reviewing" && ((0, jsx_runtime_1.jsx)(ReviewScreen_1.default, { moduleConfig: wizard.moduleConfig, activeSteps: wizard.activeSteps, answers: wizard.answers, resolveLabel: wizard.resolveLabel, onEditField: wizard.handleEditField, onSubmit: skipTerms ? wizard.handleSubmit : () => wizard.setShowTermsModal(true), onClose: handleDismiss, lang: lang, error: wizard.errorMsg, isSubmitting: wizard.isSubmitting })), wizard.formStatus === "submitting" && ((0, jsx_runtime_1.jsx)(SubmittingScreen_1.default, { title: (0, utils_1.getLocalizedText)(schema.loaderScreen.title, lang), description: (0, utils_1.getLocalizedText)(schema.loaderScreen.description, lang) })), wizard.formStatus === "submitted" && ((0, jsx_runtime_1.jsx)(ReceiptScreen_1.default, { config: wizard.moduleConfig.submission.successScreen, moduleConfig: wizard.moduleConfig, activeSteps: wizard.activeSteps, requestedFields: requestedFields, answers: (0, visibility_1.filterVisibleAnswers)(wizard.moduleConfig, wizard.answers), resolveLabel: wizard.resolveLabel, referenceId: wizard.referenceId, onClose: handleDismiss, lang: lang }))] }) }), wizard.formStatus === "editing" && ((0, jsx_runtime_1.jsx)(FormFooter_1.default, { isEditingFromReview: wizard.isEditingFromReview, currentStepIndex: wizard.currentStepIndex, displayedTotal: wizard.displayedTotal, isWiggling: wizard.isWiggling, progressPercent: wizard.progressPercent, currentFieldType: wizard.currentField?.type, nonDeferredStepsLength: wizard.nonDeferredSteps.length, activeStepsLength: wizard.activeSteps.length, skipReview: skipReview, onBack: wizard.handleBack, onCancelEdit: () => {
                            wizard.setErrorMsg(null);
                            wizard.setFormStatus("reviewing");
                            wizard.setIsEditingFromReview(false);
                        }, onUploadLater: wizard.handleUploadLater, onNext: wizard.handleNext, onSaveAndReturn: wizard.handleSaveAndReturn }))] })), !skipTerms && wizard.showTermsModal && ((0, jsx_runtime_1.jsx)(TermsModal_1.default, { style: viewportStyle, termsText: termsText, termsError: termsError, isSubmitting: wizard.isSubmitting, onAgree: () => {
                    if (wizard.isSubmitting)
                        return;
                    wizard.setShowTermsModal(false);
                    wizard.handleSubmit();
                }, onCancel: () => wizard.setShowTermsModal(false) }))] }));
    if (dialogOnly) {
        return ((0, jsx_runtime_1.jsx)(context_1.TypeformWebContext.Provider, { value: contextValue, children: dialogMarkup }));
    }
    return ((0, jsx_runtime_1.jsx)(context_1.TypeformWebContext.Provider, { value: contextValue, children: (0, jsx_runtime_1.jsxs)("div", { className: "mt-16 sm:mt-24", children: [(0, jsx_runtime_1.jsx)("h2", { className: "font-serif text-2xl sm:text-3xl text-primary-light font-medium tracking-wide", children: (0, utils_1.getLocalizedText)(schema.title, lang) }), (0, jsx_runtime_1.jsx)("div", { className: "mt-8 grid grid-cols-1 gap-4 lg:grid-cols-3 sm:gap-5", children: Object.entries(schema.modules).map(([key, mod]) => ((0, jsx_runtime_1.jsx)(ServiceCard_1.default, { moduleKey: key, title: (0, utils_1.getLocalizedText)(mod.title, lang), description: (0, utils_1.getLocalizedText)(mod.subtitle, lang), isActive: wizard.activeModule === key, onClick: () => wizard.handleModuleOpen(key), onLockedClick: onLockedModuleClick }, key))) }), dialogMarkup] }) }));
}
//# sourceMappingURL=Form.js.map