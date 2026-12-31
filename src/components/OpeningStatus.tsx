import { component$, useSignal, useVisibleTask$ } from '@qwik.dev/core';
import { openingStatus, type OpeningHours } from './openingHours';

export default component$((props: { hours?: OpeningHours }) => {
  const status = useSignal(openingStatus(props.hours, Date.now()));

  // Update an open tab at the next known boundary without polling Places.
  // oxlint-disable-next-line qwik/no-use-visible-task
  useVisibleTask$(({ track, cleanup }) => {
    const hours = track(() => props.hours);
    let timer: ReturnType<typeof setTimeout> | undefined;
    function refresh() {
      const now = Date.now();
      const next = openingStatus(hours, now);
      status.value = next;
      if (next?.until !== undefined) {
        timer = setTimeout(refresh, Math.min(next.until - now, 2_147_483_647));
      }
    }
    refresh();
    cleanup(() => clearTimeout(timer));
  });

  return (
    <div class="lum-btn lum-btn-p-1 lum-bg-transparent hover:lum-bg-lum-card-bg text-lum-text-secondary! animate-in fade-in motion-safe:slide-in-from-top-16 min-h-13.5 motion-safe:duration-1300">
      {status.value && (
        <div class="*:animate-in *:fade-in *:motion-safe:duration-800">
          {status.value.open ? (
            <p class="flex items-center gap-2 font-medium text-green-200/80">
              <span class="lum-grad-bg-green-300 h-2 w-2 rounded-full" />
              We're open, come on in!
            </p>
          ) : (
            <p class="flex items-center gap-2 font-medium text-red-200/80">
              <span class="lum-grad-bg-red-300 h-2 w-2 rounded-full" />
              We're closed at the moment.
            </p>
          )}
          {status.value.detail && (
            <p class="text-lum-text-secondary text-sm">{status.value.detail}</p>
          )}
        </div>
      )}
    </div>
  );
});
