import { $, component$, Slot } from '@qwik.dev/core';
import BookOpen from 'lucide-icons-qwik/icons/BookOpen';

// Qwik handles fragment scrolling, but leaves keyboard focus in the category list.
const focusCategory = $((event: MouseEvent) => {
  if (
    event.button !== 0 ||
    event.ctrlKey ||
    event.metaKey ||
    event.altKey ||
    event.shiftKey
  )
    return;
  const target = event.target;
  if (!(target instanceof Element)) return;
  const link = target.closest<HTMLAnchorElement>('a[href^="#"]');
  if (!link) return;
  link.ownerDocument
    .getElementById(link.hash.slice(1))
    ?.focus({ preventScroll: true });
});

export default component$(() => {
  return (
    <aside class="sticky top-34 hidden max-h-[calc(100svh-9rem)] flex-col self-start px-4 lg:flex">
      <div class="lum-btn-p-2 mb-2 flex items-center gap-3">
        <BookOpen />
        <h1 class="font-futura flex-1 text-2xl">MENU</h1>
      </div>
      <nav
        aria-label="Menu categories"
        onClick$={focusCategory}
        class="lum-card font-futura min-h-0 scroll-py-10 gap-2 overflow-y-auto p-4"
      >
        <Slot />
      </nav>
    </aside>
  );
});

export const MenuCategory = component$(({ name }: { name: string }) => {
  return (
    <div class="flex flex-col gap-2">
      <span class="px-2 py-1 text-orange-200">{name}</span>
      <div class="flex flex-col gap-1">
        <Slot />
      </div>
    </div>
  );
});

export const MobileMenu = component$(() => {
  return (
    <>
      <h1 class="sr-only lg:hidden">Menu</h1>
      {/* Center keyboard focus even if a small part of the next link is already visible. */}
      <nav
        aria-label="Menu categories"
        onClick$={focusCategory}
        class="lum-card *:lum-btn *:rounded-lum-1 font-futura fixed inset-x-4 top-18 z-30 scroll-px-[49%] flex-row gap-1 overflow-x-auto p-1 backdrop-blur-md lg:hidden"
      >
        <Slot />
      </nav>
    </>
  );
});
