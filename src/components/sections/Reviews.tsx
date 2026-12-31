import {
  component$,
  useContext,
  useSignal,
  useVisibleTask$,
} from '@qwik.dev/core';
import ChevronDown from 'lucide-icons-qwik/icons/ChevronDown';
import MapPin from 'lucide-icons-qwik/icons/MapPin';
import Star from 'lucide-icons-qwik/icons/Star';
import { GoogleDetailsContext } from '~/routes';
import type { PlaceReview } from '../GoogleMaps';

export default component$(() => {
  const GoogleDetails = useContext(GoogleDetailsContext);

  return (
    <>
      <div class="flex flex-col gap-2 text-center">
        <p class="text-burger-300 font-futura text-xs font-bold tracking-widest uppercase">
          Guest Feedback
        </p>
        <h2 class="font-futura text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
          See For{' '}
          <span class="from-burger-200 via-burger-400 bg-linear-to-r to-orange-400 bg-clip-text text-transparent">
            Yourself
          </span>
        </h2>
        <p class="text-lum-text-secondary mx-auto max-w-lg text-sm sm:text-base">
          Our guests love us! Real 5-star experiences and reviews from our
          Google community.
        </p>
      </div>
      <div class="relative my-10 flex w-full flex-wrap justify-evenly gap-4">
        {GoogleDetails.value.reviews?.map((review, index) => (
          <Review review={review} key={index} />
        ))}
      </div>
    </>
  );
});

const Review = component$(({ review }: { review: PlaceReview }) => {
  const expanded = useSignal(false);
  const overflowing = useSignal(false);
  const textRef = useSignal<HTMLElement>();

  // oxlint-disable-next-line qwik/no-use-visible-task
  useVisibleTask$(({ track, cleanup }) => {
    if (track(() => expanded.value)) return;
    const el = textRef.value;
    if (!el) return;

    const measure = () => {
      overflowing.value = el.scrollHeight > el.clientHeight + 1;
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    cleanup(() => observer.disconnect());
  });

  return (
    <div class="lum-card relative max-w-full min-w-0 p-6 text-left wrap-anywhere backdrop-blur-md">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div class="flex flex-1 items-center gap-2">
          {review.photo && (
            <img
              src={review.photo}
              class="size-8 shrink-0 rounded-full object-cover text-transparent"
              alt={review.author}
              aria-hidden="true"
              width={32}
              height={32}
            />
          )}
          <p class="text-lum-text text-base font-bold md:text-xl">
            {review.author}
          </p>
        </div>
        <div class="flex">
          <div
            role="img"
            aria-label={`${review.rating} out of 5 stars`}
            class="lum-grad-bg-lum-input-bg rounded-lum-2 flex gap-1 p-2"
          >
            {Array.from({ length: review.rating }, (_, i) => (
              <Star
                key={i}
                aria-hidden="true"
                class="text-lum-accent h-4 w-4 fill-current"
              />
            ))}
          </div>
        </div>
      </div>
      <p
        class={{
          'text-lum-text-secondary text-xs md:text-sm': true,
          'line-clamp-10': !expanded.value,
        }}
        ref={textRef}
      >
        {review.text}
      </p>
      <div class="flex flex-wrap items-end justify-between gap-1">
        <p class="text-left text-xs text-gray-400 md:text-sm">
          {review.published}
        </p>
        <div class="flex flex-wrap gap-1">
          {review.googleMapsUri && (
            <a
              href={review.googleMapsUri}
              target="_blank"
              class="lum-btn lum-btn-p-1 rounded-lum-2 lum-bg-transparent text-burger-200/75 text-xs md:text-sm"
            >
              <MapPin size={16} />
              Open in Google Maps
            </a>
          )}
          {overflowing.value && (
            <button
              class="lum-btn lum-btn-p-1 rounded-lum-2 lum-bg-transparent text-burger-200/75 cursor-pointer text-xs md:text-sm"
              type="button"
              aria-expanded={expanded.value}
              onClick$={() => {
                expanded.value = !expanded.value;
              }}
            >
              <div
                class={{
                  'duration-300 motion-safe:transition-transform': true,
                  'rotate-180': expanded.value,
                }}
              >
                <ChevronDown size={16} />
              </div>
              Read {expanded.value ? 'less' : 'more'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
});
