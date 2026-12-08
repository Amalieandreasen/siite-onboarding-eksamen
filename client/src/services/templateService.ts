import { apiGet, apiPost, apiPut } from "../lib/api";
import type {
  TemplateListItem,
  TemplateDetails,
  TemplateInput,
} from "../types/template";

export function getTemplates(): Promise<TemplateListItem[]> {
  return apiGet<TemplateListItem[]>("/api/templates");
}

export function getTemplate(id: number): Promise<TemplateDetails> {
  return apiGet<TemplateDetails>(`/api/templates/${id}`);
}

export function createTemplate(input: TemplateInput): Promise<TemplateDetails> {
  return apiPost<TemplateDetails>(`/api/templates`, input);
}

export function updateTemplate(
  id: number,
  input: TemplateInput,
): Promise<TemplateDetails> {
  return apiPut<TemplateDetails>(`/api/templates/${id}`, input);
}
