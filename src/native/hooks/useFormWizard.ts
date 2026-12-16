import {
  useFormWizardCore,
  type UseFormWizardCoreArgs,
} from "../../core/useFormWizardCore";

export type UseNativeFormWizardArgs = UseFormWizardCoreArgs;

export function useFormWizard(args: UseNativeFormWizardArgs) {
  return useFormWizardCore(args);
}
