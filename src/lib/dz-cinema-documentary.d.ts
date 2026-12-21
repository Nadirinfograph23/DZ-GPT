export interface DocumentaryCategory {
  id: string;
  label: string;
  keywords: string[];
}

export interface DocumentarySource {
  id: string;
  name: string;
  language: string;
  logoUrl?: string;
  url: string;
  categories: string[];
  status?: string;
}

export interface DocumentaryItem {
  id: string;
  title: string;
  section: string;
  categoryIds: string[];
  sortOrder?: number;
  seriesId?: string;
  seasonNumber?: number;
  episodeNumber?: number;
  episodeCount?: number;
  sourceId: string;
  language: string;
  duration?: string;
  publishedAt?: string;
  officialUrl: string;
  videoId?: string;
  playlistId?: string;
  thumbnailUrl?: string;
  playback?: 'publisher-embed' | 'catalogue-only';
  description: string;
  availability?: string;
}

export interface MediaDirectoryEntry {
  id: string;
  name: string;
  channelUrl: string;
  playlistsUrl?: string;
  focus: string[];
  language?: string;
  region?: string;
  shortName?: string;
  avatarUrl?: string;
  status?: string;
  searchOnly?: boolean;
  referenceUrl?: string;
}

export const ARAB_CREATOR_DIRECTORIES: MediaDirectoryEntry[];
export const ARAB_ANIMATION_PLAYLIST_DIRECTORIES: MediaDirectoryEntry[];
export const DOCUMENTARY_CATEGORIES: DocumentaryCategory[];
export const DOCUMENTARY_SOURCES: DocumentarySource[];
export const DOCUMENTARY_ITEMS: DocumentaryItem[];
export function searchDocumentaries(query: string, items?: DocumentaryItem[]): DocumentaryItem[];
