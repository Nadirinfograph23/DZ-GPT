export interface BookSearchResult {
  id: string;
  title: string;
  authors: string;
  year: string;
  language: string;
  format: string;
  source: string;
  sourceUrl: string;
  description: string;
  downloadUrl: string;
  previewUrl: string;
  downloadAvailable: boolean;
  access: string;
}
export function isBookSearchIntent(query?: string): boolean;
export function searchBooks(query: string, limit?: number): Promise<{
  books: BookSearchResult[];
  sources: string[];
  unavailableSources: string[];
}>;
