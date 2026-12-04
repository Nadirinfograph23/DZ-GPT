export type LiveTvCategoryId = 'algeria' | 'tunisia' | 'mbc' | 'news' | 'sports'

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
  embedUrl?: string
  embedType?: 'iframe' | 'hls'
}

export interface LiveTvIntent {
  mode: 'catalog' | 'channel'
  channelId?: string
  category?: LiveTvCategoryId
}

export const LIVE_TV_CATEGORIES: LiveTvCategory[]
export const LIVE_TV_CHANNELS: LiveTvChannel[]
export function getLiveTvIntent(input: string): LiveTvIntent | null
