export interface OpeningHours {
  openNow: boolean;
  changesAt?: number;
}

function timestamp(value: unknown) {
  if (typeof value === 'string') {
    const time = Date.parse(value);
    if (Number.isFinite(time)) return time;
  }
  if (value && typeof value === 'object' && 'seconds' in value) {
    const seconds = value.seconds;
    if (
      typeof seconds === 'number' ||
      (typeof seconds === 'string' && /^\d+$/.test(seconds))
    ) {
      const time = new Date(Number(seconds) * 1000).getTime();
      if (Number.isFinite(time)) return time;
    }
  }
}

export function parseHours(
  hours: Record<string, unknown>
): OpeningHours | undefined {
  const { openNow, nextCloseTime, nextOpenTime } = hours;
  if (typeof openNow !== 'boolean') return;
  return {
    openNow,
    changesAt: timestamp(openNow ? nextCloseTime : nextOpenTime),
  };
}

const timeZone = 'America/Toronto';
const prepTime = 15 * 60 * 1000;
const twelveHours = 12 * 60 * 60 * 1000;

export function openingStatus(hours: OpeningHours | undefined, now: number) {
  if (!hours) return;
  const { openNow, changesAt } = hours;
  if (changesAt === undefined) return { open: openNow };
  if (changesAt <= now) return;

  const time = openNow ? changesAt - prepTime : changesAt;
  if (time <= now) return { open: false, until: changesAt };

  const date = new Date(time);
  const clock = date.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: 'numeric',
    timeZone,
  });
  if (openNow)
    return { open: true, detail: `closing at ${clock}`, until: time };

  if (time - now > twelveHours) {
    const day = date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone,
    });
    return {
      open: false,
      detail: `opening on ${day} at ${clock}`,
      until: time - twelveHours,
    };
  }
  return { open: false, detail: `opening at ${clock}`, until: time };
}
