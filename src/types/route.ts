export type SocialPlatform = 'instagram' | 'tiktok' | 'strava';

export interface Route {
  id: string;
  title: string;
  province: string;
  city: string;
  category: 'shape' | 'city' | 'trail' | 'speed';
  shapeTag?: string;
  distanceKm: number;
  elevationM: number;
  estimatedTime: string;
  difficulty: 'EASY' | 'MODERATE' | 'HARD';
  author: string;
  authorPlatform?: SocialPlatform;
  authorHandle?: string; // Optional handle (only if user provided one)
  downloads: number;
  likes: number;
  coordinates: [number, number][];
  description: string;
  surface: string;
  createdAt: string;
}

export type CategoryFilter = 'ALL' | 'shape' | 'city' | 'trail';
export type SortOption = 'POPULAR' | 'NEWEST' | 'DISTANCE';

// Helper to safely generate social link (returns null if invalid or placeholder)
export function getSocialUrl(platform?: SocialPlatform, handle?: string): string | null {
  if (!handle) return null;
  const cleanHandle = handle.replace(/^@/, '').trim();
  if (
    !cleanHandle ||
    cleanHandle.toLowerCase() === 'runner' ||
    cleanHandle.toLowerCase() === 'anonymous' ||
    cleanHandle.toLowerCase() === 'athlete' ||
    cleanHandle.toLowerCase() === 'null' ||
    cleanHandle.toLowerCase() === 'undefined'
  ) {
    return null;
  }
  if (platform === 'tiktok') {
    return `https://www.tiktok.com/@${cleanHandle}`;
  }
  if (platform === 'strava') {
    return `https://www.strava.com/athletes/${cleanHandle}`;
  }
  return `https://www.instagram.com/${cleanHandle}/`;
}
