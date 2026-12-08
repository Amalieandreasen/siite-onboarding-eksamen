export interface Department {
  id: number;
  name: string;
  country: string;
  defaultLanguage: string;
}

export interface DepartmentInput {
  name: string;
  country: string;
  defaultLanguage: string;
}
