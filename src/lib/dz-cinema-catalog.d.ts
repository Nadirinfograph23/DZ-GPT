export interface CinemaItem {
  id: string;
  title: string;
  originalTitle: string;
  section: string;
  /** UI shelf grouping within a curated section. */
  shelfId?: string;
  categoryIds?: string[];
  sortOrder?: number;
  year?: number;
  duration?: string;
  kind: string;
  language?: string;
  sourceId: string;
  /** Shared playlist key for episodes belonging to one series. */
  seriesId?: string;
  episodeNumber?: number;
  seasonNumber?: number;
  officialUrl?: string;
  videoId?: string;
  /** Official YouTube playlist ID; embedded as a playlist inside DZ VISION. */
  playlistId?: string;
  /** Number of public playlist videos indexed for this season. */
  playlistIndexedCount?: number;
  /** False when the public playlist exceeded the safe paging limit. */
  playlistCountComplete?: boolean;
  /** Verified total episode count for the season, from external series records. */
  episodeCount?: number;
  /** Whether episode number came from title text or playlist position. */
  episodeNumberSource?: 'title' | 'playlist-order';
  trailerVideoId?: string;
  trailerUrl?: string;
  trailerSource?: string;
  publishedAt?: string;
  reviewStatus?: 'pending' | 'approved';
  sourceName?: string;
  /** Marks metadata returned by the on-demand YouTube discovery search. */
  discoverySource?: 'youtube-search' | string;
  /** YouTube Data API embed status; scraper-only results remain unverified until player load. */
  embedStatus?: 'verified' | 'unverified' | string;
  durationSeconds?: number;
  viewCount?: number;
  sourceChannelUrl?: string;
  playbackUrl?: string;
  playbackType?: 'mp4' | 'hls' | 'mov';
  playbackAttribution?: string;
  playbackLicenseUrl?: string;
  thumbnailUrl?: string;
  /** Optional verified character portrait; used as a small circular detail avatar. */
  portraitUrl?: string;
  posterUrl?: string;
  /** Render a branded title-led poster when no matching artwork is verified. */
  posterFallback?: boolean;
  license?: string;
  featured?: boolean;
  description: string;
}
export interface CinemaSource {
  id: string;
  name: string;
  type: string;
  region: string;
  language: string;
  url: string;
  sections: string[];
  note: string;
}
export interface CinemaSection { id: string; label: string; shortLabel: string }
export const CINEMA_SECTIONS: CinemaSection[];
export const CINEMA_SOURCES: CinemaSource[];
export const CINEMA_TRAILER_PUBLISHERS: Array<{ id: string; name: string; url: string }>;
export const CINEMA_ITEMS: CinemaItem[];
export function getCinemaSource(sourceId: string): CinemaSource | null;
export function searchCinemaItems(query: string, items?: CinemaItem[]): CinemaItem[];
