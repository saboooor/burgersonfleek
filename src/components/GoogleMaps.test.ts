import type { RequestEventBase } from '@qwik.dev/router';
import { afterEach, beforeEach, expect, it, vi } from 'vite-plus/test';
import { getPlaceDetails } from './GoogleMaps';

const now = '2026-06-08T16:00:00Z';
const fresh = {
  currentOpeningHours: { openNow: true, nextCloseTime: '2026-06-08T19:00:00Z' },
};
const review = {
  rating: 5,
  authorAttribution: { displayName: 'Example' },
  text: { text: 'Example feedback' },
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(now));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function fixture(cached: unknown) {
  const get = vi.fn().mockResolvedValue(JSON.stringify(cached));
  const put = vi.fn().mockResolvedValue(undefined);
  const fetch = vi.fn().mockResolvedValue(Response.json(fresh));
  vi.stubGlobal('fetch', fetch);
  const event = {
    env: { get: (key: string) => (key === 'bof' ? { get, put } : 'fixture') },
  } as unknown as RequestEventBase;
  return { get, put, fetch, read: () => getPlaceDetails(event) };
}

it('does not fetch on cache hits, even in the last 15 minutes', async () => {
  const { fetch, read } = fixture({
    currentOpeningHours: {
      openNow: true,
      nextCloseTime: '2026-06-08T16:10:00Z',
    },
  });
  expect((await read()).currentOpeningHours?.openNow).toBe(true);
  expect(fetch).not.toHaveBeenCalled();
});

it.each([
  { openNow: false, nextOpenTime: now },
  { openNow: true, nextCloseTime: '2026-06-08T15:59:00Z' },
  { openNow: false, nextOpenTime: { seconds: String(Date.parse(now) / 1000) } },
])(
  'refreshes stale cached hours at the opening or closing boundary',
  async (currentOpeningHours) => {
    const { fetch, put, read } = fixture({ currentOpeningHours });
    expect((await read()).currentOpeningHours?.openNow).toBe(true);
    expect(fetch).toHaveBeenCalledOnce();
    expect(put).toHaveBeenCalledWith('placeDetails', JSON.stringify(fresh), {
      expirationTtl: 3600,
    });
  }
);

it('can replace malformed cache entries without losing fresh data on a write failure', async () => {
  const { get, put, read } = fixture(null);
  get.mockResolvedValue('{!');
  put.mockRejectedValue(new Error('write failed'));
  expect((await read()).currentOpeningHours?.openNow).toBe(true);
});

it('keeps the page available when the cache is down', async () => {
  const { get, read } = fixture(null);
  get.mockRejectedValue(new Error('read failed'));
  await expect(read()).resolves.toEqual({});
});

it('keeps usable reviews when hours expire and a refresh fails', async () => {
  const { fetch, read } = fixture({
    currentOpeningHours: { openNow: false, nextOpenTime: now },
    reviews: [null, { rating: 5 }, { ...review, rating: 4.5 }, review],
  });
  fetch.mockResolvedValue(new Response(null, { status: 503 }));
  const details = await read();
  expect(details.currentOpeningHours).toBeUndefined();
  expect(details.reviews).toHaveLength(1);
});

it('never returns a provider error as public route data', async () => {
  const { fetch, read } = fixture(null);
  fetch.mockRejectedValue(new Error('provider unavailable'));
  await expect(read()).resolves.toEqual({});
});
