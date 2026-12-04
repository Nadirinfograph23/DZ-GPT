export type LiveTvCategoryId = 'featured' | 'algeria' | 'tunisia' | 'mbc' | 'news' | 'sports'

export interface LiveTvCategory {
  id: LiveTvCategoryId
  label: string
}

export interface LiveTvChannel {
  id: string
  name: string
  category: LiveTvCategoryId
  aliases: string[]
  url: string
  /** Only the two featured Al Jazeera channels use an in-chat player. */
  player?: 'hls' | 'iframe'
}

export interface LiveTvIntent {
  mode: 'catalog' | 'channel'
  channelId?: string
  category?: LiveTvCategoryId
}

export const LIVE_TV_CATEGORIES: LiveTvCategory[]
export const LIVE_TV_CHANNELS: LiveTvChannel[]
export function getLiveTvIntent(input: string): LiveTvIntent | null
