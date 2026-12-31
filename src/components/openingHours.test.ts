import { expect, it } from 'vite-plus/test';
import { openingStatus, parseHours } from './openingHours';

const now = Date.parse('2026-06-08T16:00:00Z');
const clock = new Intl.DateTimeFormat(undefined, {
  hour: 'numeric',
  minute: 'numeric',
  timeZone: 'America/Toronto',
});

it.each([undefined, null, 'invalid', { seconds: 'invalid' }])(
  'does not invent a time when the next change is missing or invalid',
  (time) => {
    expect(
      openingStatus(parseHours({ openNow: false, nextOpenTime: time }), now)
    ).toEqual({ open: false });
    expect(
      openingStatus(parseHours({ openNow: true, nextCloseTime: time }), now)
    ).toEqual({ open: true });
  }
);

it('requires a known open or closed state', () => {
  expect(openingStatus(parseHours({ openNow: 'false' }), now)).toBeUndefined();
  expect(openingStatus(undefined, now)).toBeUndefined();
});

it('shows the Toronto cutoff, then closes without a contradictory time and retires the status', () => {
  const cutoff = now + 45 * 60 * 1000;
  const close = now + 60 * 60 * 1000;
  const hours = parseHours({
    openNow: true,
    nextCloseTime: { seconds: close / 1000 },
  });
  const status = openingStatus(hours, now);
  expect(status?.open).toBe(true);
  expect(status?.detail).toBe(`closing at ${clock.format(cutoff)}`);
  expect(status?.until).toBe(cutoff);
  expect(openingStatus(hours, cutoff)).toEqual({ open: false, until: close });
  expect(openingStatus(hours, close)).toBeUndefined();
});

it('includes a Toronto date only for openings more than twelve hours away', () => {
  const hours = parseHours({
    openNow: false,
    nextOpenTime: '2026-06-09T15:00:00Z',
  });
  const status = openingStatus(hours, now);
  const time = clock.format(Date.parse('2026-06-09T15:00:00Z'));
  expect(status?.detail).toMatch(/^opening on /);
  expect(status?.detail).toContain(`at ${time}`);
  const threshold = Date.parse('2026-06-09T03:00:00Z');
  expect(status?.until).toBe(threshold);
  expect(openingStatus(hours, threshold)?.detail).toBe(`opening at ${time}`);
  expect(
    openingStatus(hours, Date.parse('2026-06-09T15:00:00Z'))
  ).toBeUndefined();
});
