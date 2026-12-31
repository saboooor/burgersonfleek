import type { RequestEventBase } from '@qwik.dev/router';
import { parseHours, type OpeningHours } from './openingHours';

export interface PlaceReview {
  rating: number;
  author: string;
  photo?: string;
  text: string;
  published?: string;
  googleMapsUri?: string;
}

interface PlaceDetails {
  currentOpeningHours?: OpeningHours;
  reviews?: PlaceReview[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function reviewDetails(review: unknown): PlaceReview[] {
  if (!isRecord(review)) return [];
  const {
    rating,
    authorAttribution,
    text,
    relativePublishTimeDescription,
    googleMapsUri,
  } = review;
  if (
    typeof rating !== 'number' ||
    !Number.isInteger(rating) ||
    rating < 4 ||
    rating > 5 ||
    !isRecord(authorAttribution) ||
    typeof authorAttribution.displayName !== 'string' ||
    !isRecord(text) ||
    typeof text.text !== 'string' ||
    !text.text.trim()
  )
    return [];
  return [
    {
      rating,
      author: authorAttribution.displayName,
      photo:
        typeof authorAttribution.photoUri === 'string'
          ? authorAttribution.photoUri
          : undefined,
      text: text.text,
      published:
        typeof relativePublishTimeDescription === 'string'
          ? relativePublishTimeDescription
          : undefined,
      googleMapsUri:
        typeof googleMapsUri === 'string' ? googleMapsUri : undefined,
    },
  ];
}

function parseDetails(data: unknown): PlaceDetails | undefined {
  if (!isRecord(data)) return;
  const hours = data.currentOpeningHours;
  return {
    currentOpeningHours: isRecord(hours) ? parseHours(hours) : undefined,
    reviews: Array.isArray(data.reviews)
      ? data.reviews.flatMap(reviewDetails)
      : undefined,
  };
}

async function fetchPlaceDetails(apiKey: string, kv: Env['bof']) {
  const placeId = 'ChIJGwNrpL7f1IkRam5-B2BHkw4';
  const url = new URL(`https://places.googleapis.com/v1/places/${placeId}`);
  url.searchParams.set('key', apiKey);
  url.searchParams.set(
    'fields',
    'reviews,userRatingCount,currentOpeningHours,regularOpeningHours'
  );
  const res = await fetch(url);
  if (!res.ok) return;
  const response: unknown = await res.json();
  const details = parseDetails(response);
  if (!details) return;

  try {
    await kv.put('placeDetails', JSON.stringify(response), {
      expirationTtl: 3600,
    });
  } catch {
    // The response is still useful to this visitor even if it cannot be cached.
    console.warn('Unable to cache place details');
  }
  return details;
}

export async function getPlaceDetails({
  env,
}: RequestEventBase): Promise<PlaceDetails> {
  const kv = env.get('bof') as unknown as Env['bof'] | undefined;
  if (!kv) return {};

  let cached: string | null;
  try {
    cached = await kv.get('placeDetails');
  } catch {
    // Avoid an uncached Places request per visitor during a KV outage.
    console.warn('Unable to read cached place details');
    return {};
  }

  let details: PlaceDetails | undefined;
  if (cached) {
    try {
      details = parseDetails(JSON.parse(cached));
    } catch {
      // A malformed entry can be replaced like any other cache miss.
    }
    if (details) {
      const change = details.currentOpeningHours?.changesAt;
      if (change === undefined || change > Date.now()) return details;
    }
  }

  const apiKey = env.get('GOOGLE_MAPS_API_KEY');
  if (apiKey) {
    try {
      const fresh = await fetchPlaceDetails(apiKey, kv);
      if (fresh) return fresh;
    } catch {
      console.warn('Unable to refresh place details');
    }
  }

  return details?.reviews ? { reviews: details.reviews } : {};
}
