export const RATING_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'video/mp4',
  'video/webm',
] as const;
export const RATING_POLICY = {
  MAX_MEDIA: 6,
  IMAGE_BYTES: 10 * 1024 * 1024,
  VIDEO_BYTES: 50 * 1024 * 1024,
} as const;
export const SHOP_REVIEW_RANK = {
  INSUFFICIENT_REVIEWS: 'INSUFFICIENT_REVIEWS',
  RATED: 'RATED',
  WELL_RATED: 'WELL_RATED',
  TOP_RATED: 'TOP_RATED',
} as const;

export const SHOP_REVIEW_RANK_POLICY = {
  rated: { minBuyers: 3 },
  wellRated: { minBuyers: 5, minAverage: 4.3 },
  topRated: { minBuyers: 10, minAverage: 4.7 },
} as const;
export const RATING_MODERATION_BASES = [
  'CONTENT_VIOLATION',
  'FRAUD',
  'INELIGIBLE',
  'REVIEW_APPROVED',
] as const;
