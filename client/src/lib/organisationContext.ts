import { useOutletContext } from "react-router";
import type { Department } from "../types/department";
import type { SystemItem } from "../types/system";

export interface OrganisationContext {
  openSystem: (system: SystemItem | null) => void;
  openDepartment: (department: Department | null) => void;
}

export function useOrganisationContext() {
  return useOutletContext<OrganisationContext>();
}
