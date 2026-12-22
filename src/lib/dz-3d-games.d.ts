export type DZ3DCategory = 'racing' | 'action' | 'arcade' | 'adventure' | 'simulation' | 'sports' | 'horror' | 'rpg' | 'survival' | 'strategy' | 'cloud';

export interface DZ3DGame {
  id: string;
  title: string;
  subtitle: string;
  category: DZ3DCategory;
  url: string;
  embedUrl?: string;
  source?: string;
  gradient: string;
  symbol: string;
  aiBuilt: boolean;
  aiLabel?: string;
  mobile: 'yes' | 'partial' | 'unknown';
  featured?: boolean;
  description: string;
}

export const DZ_3D_CATEGORIES: { id: 'all' | DZ3DCategory; label: string }[];
export const DZ_3D_GAMES: DZ3DGame[];
export const DZ_3D_FEATURED_IDS: string[];
