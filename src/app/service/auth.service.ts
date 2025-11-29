// src/app/models/thesis.model.ts
export interface Thesis {
  id: string;
  title: string;
  authors: string;
  adviser: string;
  year: number;
  keywords: string;
  abstract: string;
  dateAdded: string;
  pdfUrl?: string;
}