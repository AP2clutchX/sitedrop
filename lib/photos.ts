import { isNiche } from "./niches";

export function nichePhotoKey(niche: string): string {
  return isNiche(niche) ? niche : "general";
}

export function nichePhotos(niche: string): { hero: string; gallery: string[] } {
  const key = nichePhotoKey(niche);
  return {
    hero: `/niche-photos/${key}/hero.jpg`,
    gallery: [1, 2, 3].map((n) => `/niche-photos/${key}/gallery-${n}.jpg`),
  };
}
