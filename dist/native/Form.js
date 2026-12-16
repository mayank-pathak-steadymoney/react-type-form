"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = Form;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_native_1 = require("react-native");
const react_native_safe_area_context_1 = require("react-native-safe-area-context");
const ServiceCard_1 = __importDefault(require("./ServiceCard"));
const FormHeader_1 = __importDefault(require("./FormHeader"));
const FormFooter_1 = __importDefault(require("./FormFooter"));
const QuestionRenderer_1 = __importDefault(require("./QuestionRenderer"));
const ReviewScreen_1 = __importDefault(require("./ReviewScreen"));
const ReceiptScreen_1 = __importDefault(require("./ReceiptScreen"));
const SubmittingScreen_1 = __importDefault(require("./SubmittingScreen"));
const TermsModal_1 = __importDefault(require("./TermsModal"));
const useFormWizard_1 = require("./hooks/useFormWizard");
const context_1 = require("./context");
const theme_1 = require("./theme");
const utils_1 = require("../core/utils");
const visibility_1 = require("../core/visibility");
const schema_1 = require("../core/schema");
function Form({ initialState, onStateChange, onComplete, schema: rawSchema, requestedFields, calculationsRegistry = {}, validatorsRegistry = {}, lang, dialogOnly = false, skipReview = false, skipTerms = false, contextBanner, translations, termsText, termsError, initialModuleKey, theme: customTheme, hideCloseButton = false, onClose, logo, fileUploadHandler, postalLookup, addressCountry, isModuleLocked = false, isModuleAccessLoading = false, onLockedModuleClick, lockedActionLabel, onOpenUrl, }) {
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
    const mergedTheme = {
        ...theme_1.DEFAULT_TYPEFORM_THEME,
        ...customTheme,
    };
    const handleDismiss = () => {
        wizard.setActiveModule(null);
        onClose?.();
    };
    const handleFieldSubmitEditing = () => {
        if (wizard.isEditingFromReview) {
            wizard.handleSaveAndReturn();
        }
        else {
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
    return ((0, jsx_runtime_1.jsx)(react_native_safe_area_context_1.SafeAreaProvider, { children: (0, jsx_runtime_1.jsx)(context_1.TypeformNativeContext.Provider, { value: contextValue, children: (0, jsx_runtime_1.jsx)(react_native_safe_area_context_1.SafeAreaView, { style: [styles.safeArea, { backgroundColor: mergedTheme.background }], edges: ["top", "bottom", "left", "right"], children: (0, jsx_runtime_1.jsxs)(react_native_1.KeyboardAvoidingView, { style: styles.keyboardView, behavior: react_native_1.Platform.OS === "ios" ? "padding" : undefined, keyboardVerticalOffset: react_native_1.Platform.OS === "ios" ? 10 : 0, children: [wizard.activeModule && wizard.moduleConfig ? ((0, jsx_runtime_1.jsxs)(react_native_1.View, { style: styles.contentContainer, children: [contextBanner ?? null, (0, jsx_runtime_1.jsx)(FormHeader_1.default, { progressPercent: wizard.progressPercent, onClose: handleDismiss, logo: logo, title: (0, utils_1.getLocalizedText)(wizard.moduleConfig?.title || schema.title, lang), hideCloseButton: hideCloseButton }), wizard.formStatus === "editing" && ((0, jsx_runtime_1.jsx)(react_native_1.ScrollView, { style: styles.scrollArea, contentContainerStyle: styles.scrollContent, keyboardShouldPersistTaps: "handled", children: wizard.currentField && wizard.currentStepKey && ((0, jsx_runtime_1.jsx)(QuestionRenderer_1.default, { field: wizard.currentField, fieldKey: wizard.currentStepKey, value: wizard.answers[wizard.currentStepKey], answers: wizard.answers, resolvedOptions: wizard.currentOptions, error: wizard.errorMsg, resolvedDescription: wizard.currentDescription, label: wizard.currentLabel, onChange: wizard.handleAnswerChange, onAutoAdvance: wizard.handleAutoAdvance, onSubmitEditing: handleFieldSubmitEditing, lang: lang })) })), wizard.formStatus === "reviewing" && ((0, jsx_runtime_1.jsx)(ReviewScreen_1.default, { moduleConfig: wizard.moduleConfig, activeSteps: wizard.activeSteps, answers: wizard.answers, resolveLabel: wizard.resolveLabel, onEditField: wizard.handleEditField, onSubmit: skipTerms ? wizard.handleSubmit : () => wizard.setShowTermsModal(true), onClose: handleDismiss, lang: lang, error: wizard.errorMsg, isSubmitting: wizard.isSubmitting })), wizard.formStatus === "submitting" && ((0, jsx_runtime_1.jsx)(react_native_1.View, { style: styles.centerContainer, children: (0, jsx_runtime_1.jsx)(SubmittingScreen_1.default, { title: (0, utils_1.getLocalizedText)(schema.loaderScreen.title, lang), description: (0, utils_1.getLocalizedText)(schema.loaderScreen.description, lang) }) })), wizard.formStatus === "submitted" && ((0, jsx_runtime_1.jsx)(ReceiptScreen_1.default, { config: wizard.moduleConfig.submission.successScreen, moduleConfig: wizard.moduleConfig, activeSteps: wizard.activeSteps, requestedFields: requestedFields, answers: (0, visibility_1.filterVisibleAnswers)(wizard.moduleConfig, wizard.answers), resolveLabel: wizard.resolveLabel, referenceId: wizard.referenceId, onClose: handleDismiss, lang: lang })), wizard.formStatus === "editing" && ((0, jsx_runtime_1.jsx)(FormFooter_1.default, { isEditingFromReview: wizard.isEditingFromReview, currentStepIndex: wizard.currentStepIndex, progressPercent: wizard.progressPercent, currentFieldType: wizard.currentField?.type, activeStepsLength: wizard.activeSteps.length, nonDeferredStepsLength: wizard.nonDeferredSteps.length, skipReview: skipReview, onBack: wizard.handleBack, onCancelEdit: () => {
                                        wizard.setErrorMsg(null);
                                        wizard.setFormStatus("reviewing");
                                        wizard.setIsEditingFromReview(false);
                                    }, onUploadLater: wizard.handleUploadLater, onNext: wizard.handleNext, onSaveAndReturn: wizard.handleSaveAndReturn }))] })) : !dialogOnly ? ((0, jsx_runtime_1.jsxs)(react_native_1.ScrollView, { style: styles.scrollArea, contentContainerStyle: styles.launcherContent, children: [(0, jsx_runtime_1.jsx)(react_native_1.Text, { style: [styles.launcherTitle, { color: mergedTheme.primaryLight }], children: (0, utils_1.getLocalizedText)(schema.title, lang) }), (0, jsx_runtime_1.jsx)(react_native_1.View, { style: styles.launcherList, children: Object.entries(schema.modules).map(([key, mod]) => ((0, jsx_runtime_1.jsx)(ServiceCard_1.default, { moduleKey: key, title: (0, utils_1.getLocalizedText)(mod.title, lang), description: (0, utils_1.getLocalizedText)(mod.subtitle, lang), isActive: wizard.activeModule === key, onClick: () => wizard.handleModuleOpen(key), onLockedClick: onLockedModuleClick }, key))) })] })) : null, !skipTerms && wizard.showTermsModal && ((0, jsx_runtime_1.jsx)(TermsModal_1.default, { visible: wizard.showTermsModal, termsText: termsText, termsError: termsError, isSubmitting: wizard.isSubmitting, onAgree: () => {
                                if (wizard.isSubmitting)
                                    return;
                                wizard.setShowTermsModal(false);
                                wizard.handleSubmit();
                            }, onCancel: () => wizard.setShowTermsModal(false) }))] }) }) }) }));
}
const styles = react_native_1.StyleSheet.create({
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
//# sourceMappingURL=Form.js.map