export interface ClientImageSearchResult {
  id: string;
  title: string;
  source: string;
  thumbnail_url: string;
  full_image_url: string;
  source_page_url: string;
  dimensions: { width: number; height: number };
  license?: string;
  creator?: string;
}
export interface ClientImageSearchPlan {
  original_query: string;
  translated_query_en: string;
  detected_style: string;
  detected_colors: string[];
  detected_resolution: string;
  target_sources: string[];
  results: ClientImageSearchResult[];
}
export interface ClientImageSearchPayload extends ClientImageSearchPlan {
  external_searches: Array<{ source: string; url: string; description: string }>;
  searched_query: string;
  fetched_at: string;
  provider_status: { pinterest: string; wikimedia_commons: string; openverse: string };
}
export function isClientImageSearchQuery(value: string): boolean;
export function buildImageSearchPlan(originalQuery: string): ClientImageSearchPlan;
export function searchClientImages(plan: ClientImageSearchPlan, options?: { limit?: number; signal?: AbortSignal }): Promise<ClientImageSearchPayload>;
export function downloadImageDirect(url: string, filename?: string): Promise<boolean>;
