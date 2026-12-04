export type LiveTvCategoryId = 'algeria' | 'tunisia' | 'mbc' | 'news' | 'sports' | 'bahrain' | 'egypt' | 'iraq' | 'jordan' | 'kuwait' | 'lebanon' | 'libya' | 'mauritania' | 'morocco' | 'oman' | 'palestine' | 'qatar' | 'saudi' | 'sudan' | 'syria' | 'uae' | 'yemen' | 'arabic-world' | 'somalia' | 'turkish' | 'iran' | 'kurdish' | 'almajd' | 'kids' | 'roya' | 'rotana' | 'art' | 'more-tv'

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
  kind?: 'directory'
  badge?: string
}

export interface LiveTvIntent {
  mode: 'catalog' | 'channel'
  channelId?: string
  category?: LiveTvCategoryId
}

export const LIVE_TV_CATEGORIES: LiveTvCategory[]
export const LIVE_TV_CHANNELS: LiveTvChannel[]
export function getLiveTvIntent(input: string): LiveTvIntent | null
