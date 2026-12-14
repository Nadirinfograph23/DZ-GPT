export interface DocumentaryCategory {
  id: string;
  label: string;
  keywords: string[];
}

export interface DocumentarySource {
  id: string;
  name: string;
  language: string;
  url: string;
  categories: string[];
}

export interface DocumentaryItem {
  id: string;
  title: string;
  section: string;
  categoryIds: string[];
  sourceId: string;
  language: string;
  duration?: string;
  publishedAt?: string;
  officialUrl: string;
  videoId?: string;
  thumbnailUrl?: string;
  playback?: 'publisher-embed' | 'catalogue-only';
  description: string;
  availability?: string;
}

export const DOCUMENTARY_CATEGORIES: DocumentaryCategory[];
export const DOCUMENTARY_SOURCES: DocumentarySource[];
export const DOCUMENTARY_ITEMS: DocumentaryItem[];
export function searchDocumentaries(query: string, items?: DocumentaryItem[]): DocumentaryItem[];
