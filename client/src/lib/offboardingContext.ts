import { useOutletContext } from "react-router";
import type { OffboardingTemplateItem } from "../types/offboarding";

export interface OffboardingContext {
  openTask: (item: OffboardingTemplateItem | null) => void;
}

export function useOffboardingContext() {
  return useOutletContext<OffboardingContext>();
}
